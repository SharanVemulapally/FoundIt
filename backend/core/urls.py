from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import register, login, profile, change_password, FoundItemViewSet, LostReportViewSet, ClaimViewSet, NotificationViewSet, CampusBlockViewSet
router=DefaultRouter()
router.register('items',FoundItemViewSet,basename='items')
router.register('lost-reports',LostReportViewSet,basename='lost-reports')
router.register('claims',ClaimViewSet,basename='claims')
router.register('notifications',NotificationViewSet,basename='notifications')
router.register('blocks',CampusBlockViewSet,basename='blocks')
urlpatterns=[path('users/register/',register),path('users/login/',login),path('users/profile/',profile),path('users/password/',change_password),path('',include(router.urls))]
