from django.contrib import admin
from .models import CampusBlock, FoundItem, LostReport, Claim, Notification
admin.site.register([CampusBlock,FoundItem,LostReport,Claim,Notification])
