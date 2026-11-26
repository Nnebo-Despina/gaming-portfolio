import io
import shutil
import tempfile

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from PIL import Image
from rest_framework.test import APITestCase

from .models import ContactMessage, FAQ, Project

TMP_MEDIA = tempfile.mkdtemp()


def make_image(name="cover.png"):
    buf = io.BytesIO()
    Image.new("RGB", (40, 40), "orange").save(buf, "PNG")
    return SimpleUploadedFile(name, buf.getvalue(), content_type="image/png")


@override_settings(MEDIA_ROOT=TMP_MEDIA)
class PortfolioApiTests(APITestCase):
    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(TMP_MEDIA, ignore_errors=True)

    def setUp(self):
        cache.clear()  # throttle counters live in the cache
        User = get_user_model()
        self.admin = User.objects.create_user("smartte", password="pass12345!", is_staff=True)
        self.visitor = User.objects.create_user("visitor", password="pass12345!")

    def login(self):
        res = self.client.post("/api/auth/login/", {"username": "smartte", "password": "pass12345!"})
        self.assertEqual(res.status_code, 200, res.content)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {res.data['token']}")

    # ---------------------------------------------------------------- auth
    def test_login_rejects_wrong_password_and_non_staff(self):
        bad = self.client.post("/api/auth/login/", {"username": "smartte", "password": "nope"})
        self.assertEqual(bad.status_code, 400)
        non_staff = self.client.post("/api/auth/login/", {"username": "visitor", "password": "pass12345!"})
        self.assertEqual(non_staff.status_code, 400)

    def test_stale_token_does_not_block_login(self):
        self.client.credentials(HTTP_AUTHORIZATION="Token stale")
        res = self.client.post("/api/auth/login/", {"username": "smartte", "password": "pass12345!"})
        self.assertEqual(res.status_code, 200)

    def test_me_requires_login(self):
        self.assertIn(self.client.get("/api/auth/me/").status_code, (401, 403))
        self.login()
        self.assertEqual(self.client.get("/api/auth/me/").data["username"], "smartte")

    # ---------------------------------------------------------------- public vs admin
    def test_public_can_read_but_not_write_content(self):
        FAQ.objects.create(question="Q?", answer="A.")
        self.assertEqual(self.client.get("/api/faqs/").status_code, 200)
        self.assertIn(self.client.post("/api/faqs/", {"question": "x", "answer": "y"}).status_code, (401, 403))
        self.assertIn(self.client.get("/api/messages/").status_code, (401, 403))
        self.assertIn(self.client.get("/api/admin-stats/").status_code, (401, 403))

    def test_admin_can_crud_faq(self):
        self.login()
        res = self.client.post("/api/faqs/", {"question": "Q1", "answer": "A1", "order": 1})
        self.assertEqual(res.status_code, 201, res.content)
        fid = res.data["id"]
        self.assertEqual(self.client.patch(f"/api/faqs/{fid}/", {"answer": "New"}).data["answer"], "New")
        self.assertEqual(self.client.delete(f"/api/faqs/{fid}/").status_code, 204)

    def test_experience_end_before_start_is_rejected(self):
        self.login()
        res = self.client.post("/api/experience/", {
            "role": "Dev", "company": "X", "start_date": "2026-05-01", "end_date": "2026-01-01"})
        self.assertEqual(res.status_code, 400)

    # ---------------------------------------------------------------- contact form
    def test_contact_form_saves_message_without_login(self):
        res = self.client.post("/api/contact/", {
            "full_name": "Ada", "email": "ada@example.com", "interest": "Mobile UI/UX Design",
            "budget": "$100 - $500", "country": "Nigeria", "details": "Hello"})
        self.assertEqual(res.status_code, 201, res.content)
        self.assertEqual(ContactMessage.objects.count(), 1)

    def test_contact_honeypot_drops_bots(self):
        res = self.client.post("/api/contact/", {
            "full_name": "Bot", "email": "b@example.com", "interest": "x", "budget": "x",
            "country": "x", "details": "spam", "website": "http://spam.example"})
        self.assertEqual(res.status_code, 201)
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_admin_inbox_mark_read_and_delete(self):
        msg = ContactMessage.objects.create(full_name="Ada", email="a@b.co", interest="i",
                                            budget="b", country="c", details="d")
        self.login()
        self.assertEqual(len(self.client.get("/api/messages/").data), 1)
        res = self.client.patch(f"/api/messages/{msg.id}/", {"is_read": True}, format="json")
        self.assertTrue(res.data["is_read"])
        # the message content itself can't be rewritten
        self.client.patch(f"/api/messages/{msg.id}/", {"details": "tampered"}, format="json")
        msg.refresh_from_db()
        self.assertEqual(msg.details, "d")
        self.assertEqual(self.client.delete(f"/api/messages/{msg.id}/").status_code, 204)

    # ---------------------------------------------------------------- projects
    def test_project_upload_edit_filter_delete(self):
        self.login()
        res = self.client.post("/api/projects/", {
            "name": "Demo", "description": "d", "category": "web-dev", "tags": "UI/UX, React",
            "website_link": "demo.example.com", "featured": "true", "image": make_image()},
            format="multipart")
        self.assertEqual(res.status_code, 201, res.content)
        pid = res.data["id"]
        self.assertEqual(res.data["tags"], ["UI/UX", "React"])       # read format comes back
        self.assertEqual(res.data["websiteLink"], "demo.example.com")
        self.assertTrue(res.data["image"].startswith("http"))

        # edit without re-uploading the image
        res = self.client.patch(f"/api/projects/{pid}/", {"name": "Renamed"}, format="multipart")
        self.assertEqual(res.status_code, 200, res.content)
        self.assertEqual(res.data["name"], "Renamed")

        # public filters
        self.client.credentials()
        self.assertEqual(len(self.client.get("/api/projects/?category=web-dev").data), 1)
        self.assertEqual(len(self.client.get("/api/projects/?category=mobile-ui").data), 0)
        self.assertEqual(len(self.client.get("/api/projects/?featured=true").data), 1)
        self.assertIn(self.client.delete(f"/api/projects/{pid}/").status_code, (401, 403))

        self.login()
        image_name = Project.objects.get(pk=pid).image.name
        self.assertEqual(self.client.delete(f"/api/projects/{pid}/").status_code, 204)
        self.assertFalse(Project.objects.filter(pk=pid).exists())
        from django.core.files.storage import default_storage
        self.assertFalse(default_storage.exists(image_name))   # file cleaned up

    def test_project_requires_image_on_create(self):
        self.login()
        res = self.client.post("/api/projects/", {"name": "No image", "category": "web-ui"}, format="multipart")
        self.assertEqual(res.status_code, 400)
        self.assertIn("image", res.data)

    def test_stats(self):
        self.login()
        res = self.client.get("/api/admin-stats/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["unread"], 0)
