from django.db import models


class Project(models.Model):
    CATEGORIES = [
        ("mobile-ui", "Mobile UI"),
        ("web-ui", "Web UI"),
        ("web-dev", "Web Dev"),
    ]
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to="projects/")
    category = models.CharField(max_length=20, choices=CATEGORIES)
    tags = models.CharField(max_length=200, blank=True, help_text="Comma separated: UI/UX, App Design")
    figma_link = models.CharField(max_length=500, blank=True)
    behance_link = models.CharField(max_length=500, blank=True)
    website_link = models.CharField(max_length=500, blank=True)
    featured = models.BooleanField(default=False)
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created"]

    def __str__(self):
        return self.name


class ContactMessage(models.Model):
    full_name = models.CharField(max_length=120)
    email = models.EmailField()
    phone = models.CharField(max_length=40, blank=True)
    interest = models.CharField(max_length=80)
    budget = models.CharField(max_length=40)
    country = models.CharField(max_length=80)
    details = models.TextField()
    is_read = models.BooleanField(default=False)
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created"]

    def __str__(self):
        return f"{self.full_name} - {self.interest}"


class Experience(models.Model):
    role = models.CharField(max_length=150)
    company = models.CharField(max_length=150)
    location = models.CharField(max_length=120, blank=True)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    is_current = models.BooleanField(default=False)
    description = models.TextField(blank=True)
    order = models.PositiveIntegerField(default=0, help_text="Lower shows first")

    class Meta:
        ordering = ["order", "-start_date"]

    def __str__(self):
        return f"{self.role} @ {self.company}"


class Education(models.Model):
    school = models.CharField(max_length=150)
    qualification = models.CharField(max_length=150)
    start_year = models.PositiveIntegerField()
    end_year = models.PositiveIntegerField(null=True, blank=True)
    description = models.TextField(blank=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "-start_year"]
        verbose_name_plural = "education"

    def __str__(self):
        return f"{self.qualification} - {self.school}"


class FAQ(models.Model):
    question = models.CharField(max_length=250)
    answer = models.TextField()
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "FAQ"

    def __str__(self):
        return self.question


class SocialLink(models.Model):
    PLATFORMS = [
        ("behance", "Behance"), ("twitter", "X / Twitter"), ("linkedin", "LinkedIn"),
        ("github", "GitHub"), ("instagram", "Instagram"), ("whatsapp", "WhatsApp"),
        ("fiverr", "Fiverr"), ("tiktok", "TikTok"), ("telegram", "Telegram"),
        ("email", "Email"), ("other", "Other"),
    ]
    platform = models.CharField(max_length=20, choices=PLATFORMS)
    label = models.CharField(max_length=100, help_text="Text shown, e.g. @callmesmartte")
    url = models.CharField(max_length=300)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return f"{self.platform}: {self.label}"
