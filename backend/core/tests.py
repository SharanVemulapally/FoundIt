from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework import status
from .models import FoundItem, Claim
User = get_user_model()

class FoundItApiTests(APITestCase):
    def setUp(self):
        self.student = User.objects.create_user(username='student1', email='student@example.com', password='StrongPass123!')
        self.admin = User.objects.create_superuser(username='deskadmin', email='admin@example.com', password='StrongPass123!')
        self.item = FoundItem.objects.create(
            name='Blue backpack', category='Bags & Wallets', colour='Blue', brand='TestBrand',
            campus_block='Library', location_detail='Reading hall', found_date='2026-12-01',
            description='Blue backpack', status='Available', verification_question='What is inside?',
            secret_answer='A red notebook', logged_by='Desk Admin', coordinates=[17.0, 78.0]
        )

    def test_student_registration_creates_student_role(self):
        response = self.client.post('/api/users/register/', {
            'username':'newstudent','email':'new@example.com','password':'StrongPass123!','fullName':'New Student'
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['user']['role'], 'student')

    def test_public_item_list_does_not_leak_secret_answer(self):
        response = self.client.get('/api/items/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        item_data = response.data['results'][0]
        self.assertNotIn('secretAnswer', item_data)
        self.assertNotIn('verificationQuestion', item_data)

    def test_student_can_submit_claim_but_cannot_review_it(self):
        self.client.force_authenticate(user=self.student)
        response = self.client.post('/api/claims/', {'itemId':self.item.pk,'submittedAnswer':'A red notebook'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        claim_id = response.data['id']
        denied = self.client.patch(f'/api/claims/{claim_id}/', {'status':'Approved'}, format='json')
        self.assertEqual(denied.status_code, status.HTTP_403_FORBIDDEN)
        self.client.force_authenticate(user=self.admin)
        approved = self.client.patch(f'/api/claims/{claim_id}/', {'status':'Approved','decisionNote':'Verified'}, format='json')
        self.assertEqual(approved.status_code, status.HTTP_200_OK)
        self.item.refresh_from_db()
        self.assertEqual(self.item.status, 'Returned')

    def test_admin_create_item_with_token_persists_after_logout(self):
        from rest_framework.authtoken.models import Token
        token, _ = Token.objects.get_or_create(user=self.admin)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token.key}')
        created = self.client.post('/api/items/', {
            'name': 'Silver Laptop',
            'category': 'Electronics',
            'colour': 'Silver',
            'brand': 'Apple',
            'campusBlock': 'Engineering Hall',
            'locationDetail': 'Room 204',
            'foundDate': '2026-12-12',
            'description': 'Found near desk',
            'status': 'Available',
            'verificationQuestion': 'What sticker is on the lid?',
            'secretAnswer': 'Blue hexagon',
            'imageUrl': 'data:image/png;base64,' + ('A' * 700),
            'loggedBy': 'Desk Admin',
            'coordinates': [17.0, 78.0],
        }, format='json')
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        self.client.credentials()
        public_list = self.client.get('/api/items/')
        self.assertEqual(public_list.status_code, status.HTTP_200_OK)
        names = [item['name'] for item in public_list.data['results']]
        self.assertIn('Silver Laptop', names)

    def test_future_found_date_is_rejected(self):
        from datetime import timedelta
        from django.utils import timezone
        from rest_framework.authtoken.models import Token
        token, _ = Token.objects.get_or_create(user=self.admin)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token.key}')
        future_date = (timezone.localdate() + timedelta(days=5)).isoformat()
        response = self.client.post('/api/items/', {
            'name': 'Future Item',
            'category': 'Electronics',
            'colour': 'Black',
            'brand': 'Test',
            'campusBlock': 'Central Library',
            'locationDetail': 'Desk',
            'foundDate': future_date,
            'description': 'Should fail validation',
            'status': 'Available',
            'verificationQuestion': 'Color?',
            'secretAnswer': 'Black',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
