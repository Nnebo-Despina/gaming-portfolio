"""
Imports the content that used to be hard-coded in the React app into the database,
so the redesigned site is full from day one.

    python manage.py seed_content

Safe to run more than once: anything that already exists is skipped.
Reads frontend/public/portfolioData/portfolio-db.json and the project images
from frontend/public/projects/ (override with --frontend-dir).
"""

import json
from datetime import date
from pathlib import Path

from django.conf import settings
from django.core.files import File
from django.core.management.base import BaseCommand

from core.models import Education, Experience, FAQ, Project, SocialLink

SOCIALS = [
    ("behance", "behance.net/smarttennebs22", "https://behance.net/smarttennebs22"),
    ("twitter", "@callme_smartte", "https://x.com/callme_smartte"),
    ("instagram", "@callme_smartte", "https://instagram.com/callme_smartte"),
    ("tiktok", "@callme_smartte", "https://tiktok.com/@callme_smartte"),
    ("whatsapp", "+234 813 574 4702", "https://wa.me/2348135744702"),
    ("telegram", "@smarttech_203", "https://t.me/smarttech_203"),
    ("email", "smarttennebs22@gmail.com", "mailto:smarttennebs22@gmail.com"),
]

# (role, start, end_or_None, description). No end date = still ongoing.
EXPERIENCE = [
    ("App Front End Developer ~ Flutter", date(2026, 1, 1), None,
     "Worked on building responsive interfaces and improving user experience across multiple mobile applications, focusing on performance, accessibility, and clean design."),
    ("Web Front End Development ~ React", date(2025, 6, 1), date(2025, 12, 31),
     "Worked on building responsive interfaces and improving user experience across multiple websites & webapps, focusing on performance, accessibility, and clean design."),
    ("UI/UX Design ~ Figma", date(2025, 1, 1), date(2025, 5, 31),
     "Worked on building responsive interfaces and creating user experience across multiple web & mobile sites and applications, focusing on performance, accessibility, and clean design."),
]

# (qualification, school, start_year, description). Edit the school names in the dashboard if they differ.
EDUCATION = [
    ("App Front End Development ~ Flutter", "Aptech", 2026,
     "Studied core principles of app development and design, gaining practical skills in building responsive, user-friendly digital products."),
    ("Web Front End Development ~ React", "Aptech", 2026,
     "Studied core principles of web development and UI/UX design, gaining practical skills in building responsive, user-friendly digital products."),
    ("UI/UX Design ~ Figma", "Self-taught", 2025,
     "Studied core principles of website & app development and UI/UX design, gaining practical skills in building responsive, user-friendly digital products."),
]


class Command(BaseCommand):
    help = "Import existing portfolio content (projects, FAQ, socials, experience, education)."

    def add_arguments(self, parser):
        parser.add_argument(
            "--frontend-dir",
            default=str(Path(settings.BASE_DIR).parent / "frontend"),
            help="Path to the React project (default: ../frontend)",
        )

    def handle(self, *args, **opts):
        frontend = Path(opts["frontend_dir"])
        db_file = frontend / "public" / "portfolioData" / "portfolio-db.json"
        data = {}
        if db_file.exists():
            data = json.loads(db_file.read_text(encoding="utf-8-sig"))
        else:
            self.stdout.write(self.style.WARNING(f"Not found: {db_file} (skipping projects and FAQ)"))

        self._projects(data.get("projects", []), frontend / "public")
        self._faqs(data.get("FAQ", []))
        self._simple("socials", SocialLink, SOCIALS, lambda i, r: dict(
            platform=r[0], label=r[1], url=r[2], order=i))
        self._simple("experience", Experience, EXPERIENCE, lambda i, r: dict(
            role=r[0], company="Freelance", start_date=r[1], end_date=r[2],
            is_current=r[2] is None, description=r[3], order=i))
        self._simple("education", Education, EDUCATION, lambda i, r: dict(
            qualification=r[0], school=r[1], start_year=r[2], description=r[3], order=i))
        self.stdout.write(self.style.SUCCESS("Done. Open the admin dashboard to edit anything."))

    # ------------------------------------------------------------------
    def _projects(self, projects, public_dir):
        made = 0
        for i, p in enumerate(projects):
            if Project.objects.filter(name=p["name"]).exists():
                continue
            image_path = public_dir / p["image"].lstrip("/")
            if not image_path.exists():
                self.stdout.write(self.style.WARNING(f"Image missing, skipped: {p['name']}"))
                continue
            project = Project(
                name=p["name"],
                description=p.get("description", ""),
                category=p["category"],
                tags=", ".join(p.get("tags", [])),
                figma_link=p.get("figmaLink", ""),
                behance_link=p.get("behanceLink", ""),
                website_link=p.get("websiteLink", ""),
                featured=i < 3,
            )
            with image_path.open("rb") as fh:
                project.image.save(image_path.name, File(fh), save=True)
            made += 1
        self.stdout.write(f"projects: {made} added")

    def _faqs(self, faqs):
        made = 0
        for i, f in enumerate(faqs):
            _, created = FAQ.objects.get_or_create(
                question=f["question"], defaults={"answer": f["answer"], "order": i})
            made += created
        self.stdout.write(f"faqs: {made} added")

    def _simple(self, label, model, rows, build):
        if model.objects.exists():  # don't duplicate on a second run
            self.stdout.write(f"{label}: already has data, skipped")
            return
        for i, row in enumerate(rows):
            model.objects.create(**build(i, row))
        self.stdout.write(f"{label}: {len(rows)} added")
