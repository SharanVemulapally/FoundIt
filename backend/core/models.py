from django.conf import settings
from django.db import models

class CampusBlock(models.Model):
    code = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    coordinates = models.JSONField(default=list)
    desk_location = models.CharField(max_length=180, blank=True)
    open_hours = models.CharField(max_length=120, blank=True)
    def __str__(self): return f'{self.code} - {self.name}'

class FoundItem(models.Model):
    STATUS = [('Available','Available'),('Pending Claim','Pending Claim'),('Returned','Returned'),('Disposed','Disposed')]
    CATEGORIES = [(x,x) for x in ['Electronics','Bags & Wallets','Books & Stationery','Clothing','Sports Gear']]
    name = models.CharField(max_length=180)
    category = models.CharField(max_length=60, choices=CATEGORIES)
    colour = models.CharField(max_length=60, blank=True)
    brand = models.CharField(max_length=100, blank=True)
    campus_block = models.CharField(max_length=120)
    location_detail = models.CharField(max_length=180, blank=True)
    found_date = models.DateField()
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to='found_items/', blank=True, null=True)
    image_url = models.TextField(blank=True)
    status = models.CharField(max_length=30, choices=STATUS, default='Available')
    verification_question = models.CharField(max_length=255)
    secret_answer = models.CharField(max_length=255)
    logged_by = models.CharField(max_length=120, blank=True)
    coordinates = models.JSONField(default=list)
    returned_date = models.DateField(blank=True, null=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='logged_items')
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta: ordering = ['-created_at']
    def __str__(self): return f'{self.name} ({self.id})'

class LostReport(models.Model):
    STATUS = [('Active','Active'),('Matched','Matched'),('Recovered','Recovered')]
    CATEGORIES = FoundItem.CATEGORIES
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='lost_reports')
    reporter_name = models.CharField(max_length=150)
    item_name = models.CharField(max_length=180)
    category = models.CharField(max_length=60, choices=CATEGORIES)
    colour = models.CharField(max_length=60, blank=True)
    brand = models.CharField(max_length=100, blank=True)
    campus_block = models.CharField(max_length=120)
    lost_location = models.CharField(max_length=180, blank=True)
    lost_date_start = models.DateField()
    lost_date_end = models.DateField()
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to='lost_reports/', blank=True, null=True)
    image_url = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS, default='Active')
    coordinates = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta: ordering = ['-created_at']

class Claim(models.Model):
    STATUS = [('Submitted','Submitted'),('Approved','Approved'),('Rejected','Rejected'),('Withdrawn','Withdrawn')]
    item = models.ForeignKey(FoundItem, on_delete=models.CASCADE, related_name='claims')
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='claims')
    submitted_answer = models.CharField(max_length=255)
    status = models.CharField(max_length=20, choices=STATUS, default='Submitted')
    decision_note = models.TextField(blank=True)
    submitted_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    class Meta: ordering = ['-submitted_at']

class Notification(models.Model):
    TYPE = [(x,x) for x in ['match','claim_submitted','claim_approved','claim_rejected','returned','system']]
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=180)
    message = models.TextField()
    type = models.CharField(max_length=30, choices=TYPE, default='system')
    link_to = models.CharField(max_length=255, blank=True)
    read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta: ordering = ['-created_at']
