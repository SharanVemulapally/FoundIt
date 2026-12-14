from django.contrib.auth import authenticate, get_user_model
from django.db.models import Q
from django.utils.dateparse import parse_date
from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from .models import CampusBlock, FoundItem, LostReport, Claim, Notification
from .serializers import (UserSerializer, RegisterSerializer, FoundItemSerializer, LostReportSerializer,
                          ClaimSerializer, NotificationSerializer, CampusBlockSerializer)
from .permissions import IsCampusAdminOrReadOnly
User=get_user_model()

def notify(user,title,message,kind='system',link=''):
    if user: Notification.objects.create(user=user,title=title,message=message,type=kind,link_to=link)

def match_score(report,item):
    score=0
    if report.category==item.category: score+=3
    if report.campus_block.lower()==item.campus_block.lower(): score+=2
    if report.colour and item.colour and report.colour.lower()==item.colour.lower(): score+=1
    if report.brand and item.brand and report.brand.lower()==item.brand.lower(): score+=1
    if report.lost_date_start <= item.found_date <= report.lost_date_end: score+=1
    return score

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer=RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True); user=serializer.save()
    token,_=Token.objects.get_or_create(user=user)
    return Response({'token':token.key,'user':UserSerializer(user).data},status=status.HTTP_201_CREATED)

@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    identity=request.data.get('username','').strip()
    password=request.data.get('password','')
    user=User.objects.filter(Q(username__iexact=identity)|Q(email__iexact=identity)).first()
    user=authenticate(request,username=user.username,password=password) if user else None
    if not user: return Response({'detail':'Invalid username/email or password.'},status=status.HTTP_400_BAD_REQUEST)
    token,_=Token.objects.get_or_create(user=user)
    return Response({'token':token.key,'user':UserSerializer(user).data})

@api_view(['GET','PATCH'])
@permission_classes([IsAuthenticated])
def profile(request):
    if request.method=='PATCH':
        user=request.user
        for field in ['email','first_name','last_name']:
            if field in request.data: setattr(user,field,request.data[field])
        user.save()
    return Response(UserSerializer(request.user).data)

class FoundItemViewSet(viewsets.ModelViewSet):
    queryset=FoundItem.objects.all().select_related('created_by')
    serializer_class=FoundItemSerializer
    permission_classes=[IsCampusAdminOrReadOnly]
    def get_queryset(self):
        qs=super().get_queryset()
        status_value=self.request.query_params.get('status')
        category=self.request.query_params.get('category')
        if status_value: qs=qs.filter(status=status_value)
        if category: qs=qs.filter(category=category)
        return qs
    def perform_update(self,serializer):
        item=serializer.save()
        if item.status=='Returned' and item.returned_date is None:
            from django.utils import timezone
            item.returned_date=timezone.localdate(); item.save(update_fields=['returned_date'])
    @action(detail=True,methods=['get'],permission_classes=[IsAuthenticated])
    def matches(self,request,pk=None):
        item=self.get_object()
        reports=[r for r in LostReport.objects.filter(status='Active') if match_score(r,item)>=4]
        return Response(LostReportSerializer(reports,many=True,context={'request':request}).data)

class LostReportViewSet(viewsets.ModelViewSet):
    serializer_class=LostReportSerializer
    permission_classes=[IsAuthenticated]
    def get_queryset(self):
        qs=LostReport.objects.select_related('user')
        if self.request.user.is_staff: return qs
        return qs.filter(user=self.request.user)
    def perform_create(self,serializer):
        report=serializer.save()
        matches=[i for i in FoundItem.objects.filter(status='Available') if match_score(report,i)>=4]
        if matches: notify(report.user,'Potential item match found',f'FoundIt found {len(matches)} possible match(es) for {report.item_name}.','match','/student/matches')
    @action(detail=True,methods=['get'])
    def matches(self,request,pk=None):
        report=self.get_object()
        items=[i for i in FoundItem.objects.filter(status__in=['Available','Pending Claim']) if match_score(report,i)>=2]
        items.sort(key=lambda item:match_score(report,item),reverse=True)
        data=[]
        for item in items:
            score=match_score(report,item); percentage=min(100,round(score/8*100))
            safe=FoundItemSerializer(item,context={'request':request}).data
            data.append({'item':safe,'score':min(5,max(2,round(score/8*5))),'percentage':percentage,
                         'tierLabel':'5/5 Excellent Match' if percentage>=85 else '4/5 Strong Match' if percentage>=65 else '3/5 Possible Match' if percentage>=40 else '2/5 Weak Match','reasons':[]})
        return Response(data)

class ClaimViewSet(viewsets.ModelViewSet):
    serializer_class=ClaimSerializer
    http_method_names=['get','post','patch','head','options']
    def get_queryset(self):
        qs=Claim.objects.select_related('item','student')
        return qs if self.request.user.is_staff else qs.filter(student=self.request.user)
    def perform_create(self,serializer):
        claim=serializer.save()
        item=claim.item
        if item.status=='Available': item.status='Pending Claim'; item.save(update_fields=['status'])
        notify(claim.student,'Claim submitted',f'Your claim for {item.name} is awaiting desk review.','claim_submitted','/student/claims')
        for admin in User.objects.filter(is_staff=True): notify(admin,'New claim submitted',f'{claim.student.username} submitted a claim for {item.name}.','claim_submitted','/admin/claims')
    @action(detail=True,methods=['post'],permission_classes=[IsAuthenticated])
    def withdraw(self,request,pk=None):
        claim=self.get_object()
        if claim.student_id != request.user.id: return Response({'detail':'Not allowed.'},status=403)
        if claim.status != 'Submitted': return Response({'detail':'Only submitted claims can be withdrawn.'},status=400)
        claim.status='Withdrawn'; claim.decision_note='Withdrawn by student.'; claim.save()
        if not claim.item.claims.filter(status='Submitted').exists(): claim.item.status='Available'; claim.item.save(update_fields=['status'])
        return Response(self.get_serializer(claim).data)
    def partial_update(self,request,*args,**kwargs):
        if not request.user.is_staff: return Response({'detail':'Only campus administrators can review claims.'},status=403)
        claim=self.get_object(); decision=request.data.get('status')
        if decision not in ['Approved','Rejected','Withdrawn']: return Response({'detail':'Invalid claim status.'},status=400)
        claim.status=decision; claim.decision_note=request.data.get('decisionNote',''); claim.save()
        if decision=='Approved':
            from django.utils import timezone
            claim.item.status='Returned'; claim.item.returned_date=timezone.localdate(); claim.item.save()
            notify(claim.student,'Claim approved',claim.decision_note or f'Your claim for {claim.item.name} was approved.','claim_approved','/student/claims')
        elif decision=='Rejected':
            if not claim.item.claims.filter(status='Submitted').exists(): claim.item.status='Available'; claim.item.save(update_fields=['status'])
            notify(claim.student,'Claim update',claim.decision_note or f'Your claim for {claim.item.name} was rejected.','claim_rejected','/student/claims')
        return Response(self.get_serializer(claim).data)

class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class=NotificationSerializer
    def get_queryset(self): return Notification.objects.filter(user=self.request.user)
    @action(detail=True,methods=['post'])
    def read(self,request,pk=None):
        item=self.get_object(); item.read=True; item.save(update_fields=['read']); return Response(self.get_serializer(item).data)
    @action(detail=False,methods=['post'])
    def read_all(self,request):
        self.get_queryset().filter(read=False).update(read=True); return Response({'updated':True})

class CampusBlockViewSet(viewsets.ReadOnlyModelViewSet):
    queryset=CampusBlock.objects.all(); serializer_class=CampusBlockSerializer
    permission_classes=[AllowAny]

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    current=request.data.get('currentPassword',''); new=request.data.get('newPassword','')
    if not request.user.check_password(current): return Response({'detail':'Current password is incorrect.'},status=400)
    if len(new)<8: return Response({'detail':'New password must contain at least 8 characters.'},status=400)
    request.user.set_password(new); request.user.save()
    Token.objects.filter(user=request.user).delete(); token=Token.objects.create(user=request.user)
    return Response({'detail':'Password updated.','token':token.key})
