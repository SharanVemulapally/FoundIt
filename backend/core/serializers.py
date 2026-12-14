from django.contrib.auth import authenticate, get_user_model
from django.utils import timezone
from rest_framework import serializers
from .models import CampusBlock, FoundItem, LostReport, Claim, Notification
User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    username = serializers.CharField()
    fullName = serializers.SerializerMethodField()
    studentId = serializers.SerializerMethodField()
    joinedAt = serializers.DateTimeField(source='date_joined', format='%Y-%m-%d', read_only=True)
    department = serializers.SerializerMethodField()
    notificationPrefs = serializers.SerializerMethodField()
    role = serializers.SerializerMethodField()
    class Meta:
        model = User
        fields = ['id','username','email','fullName','studentId','joinedAt','department','notificationPrefs','role']
    def get_id(self,obj): return str(obj.pk)
    def get_fullName(self,obj): return obj.get_full_name() or obj.username
    def get_studentId(self,obj): return f'STU-{obj.pk:06d}' if not obj.is_staff else None
    def get_department(self,obj): return 'Undergraduate Studies'
    def get_role(self,obj): return 'admin' if obj.is_staff or obj.is_superuser else 'student'
    def get_notificationPrefs(self,obj): return {'matchAlerts':True,'claimUpdates':True,'weeklyDigest':False}

class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    fullName = serializers.CharField(required=False, allow_blank=True)
    def validate_username(self,value):
        if User.objects.filter(username__iexact=value).exists(): raise serializers.ValidationError('Username already exists.')
        return value
    def validate_email(self,value):
        if User.objects.filter(email__iexact=value).exists(): raise serializers.ValidationError('Email already registered.')
        return value
    def create(self,validated_data):
        name = validated_data.pop('fullName', '').strip()
        user = User.objects.create_user(**validated_data)
        if name:
            parts = name.split(' ',1); user.first_name=parts[0]; user.last_name=parts[1] if len(parts)>1 else ''; user.save()
        return user

class FoundItemSerializer(serializers.ModelSerializer):
    id = serializers.CharField(read_only=True)
    campusBlock = serializers.CharField(source='campus_block')
    locationDetail = serializers.CharField(source='location_detail', required=False, allow_blank=True)
    foundDate = serializers.DateField(source='found_date')
    imageUrl = serializers.CharField(source='image_url', required=False, allow_blank=True)
    verificationQuestion = serializers.CharField(source='verification_question')
    secretAnswer = serializers.CharField(source='secret_answer', write_only=True, required=False)
    loggedBy = serializers.CharField(source='logged_by', required=False, allow_blank=True)
    returnedDate = serializers.DateField(source='returned_date', required=False, allow_null=True)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)
    class Meta:
        model=FoundItem
        fields=['id','name','category','colour','brand','campusBlock','locationDetail','foundDate','description','image','imageUrl','status','verificationQuestion','secretAnswer','loggedBy','coordinates','returnedDate','createdAt']
    def validate_foundDate(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError('Found date cannot exceed the current date.')
        return value

    def to_representation(self,instance):
        data=super().to_representation(instance)
        if not self.context.get('request') or not self.context['request'].user.is_staff:
            data.pop('verificationQuestion',None)
        return data
    def create(self,validated_data):
        request=self.context.get('request')
        if request and request.user.is_authenticated: validated_data['created_by']=request.user
        return super().create(validated_data)

class LostReportSerializer(serializers.ModelSerializer):
    id=serializers.CharField(read_only=True)
    userId=serializers.CharField(source='user_id',read_only=True)
    reporterName=serializers.CharField(source='reporter_name',required=False)
    itemName=serializers.CharField(source='item_name')
    campusBlock=serializers.CharField(source='campus_block')
    lostLocation=serializers.CharField(source='lost_location',required=False,allow_blank=True)
    lostDateStart=serializers.DateField(source='lost_date_start')
    lostDateEnd=serializers.DateField(source='lost_date_end')
    imageUrl=serializers.CharField(source='image_url',required=False,allow_blank=True)
    createdAt=serializers.DateTimeField(source='created_at',read_only=True)
    class Meta:
        model=LostReport
        fields=['id','userId','reporterName','itemName','category','colour','brand','campusBlock','lostLocation','lostDateStart','lostDateEnd','description','image','imageUrl','status','coordinates','createdAt']
    def validate(self, attrs):
        today = timezone.localdate()
        start = attrs.get('lost_date_start')
        end = attrs.get('lost_date_end')
        if start and start > today:
            raise serializers.ValidationError({'lostDateStart': 'Lost date cannot exceed the current date.'})
        if end and end > today:
            raise serializers.ValidationError({'lostDateEnd': 'Lost date cannot exceed the current date.'})
        if start and end and end < start:
            raise serializers.ValidationError({'lostDateEnd': 'End date cannot be earlier than start date.'})
        return attrs

    def create(self,validated_data):
        req=self.context['request']; validated_data['user']=req.user
        validated_data.setdefault('reporter_name', req.user.get_full_name() or req.user.username)
        return super().create(validated_data)

class ClaimSerializer(serializers.ModelSerializer):
    id=serializers.CharField(read_only=True)
    itemId=serializers.PrimaryKeyRelatedField(source='item',queryset=FoundItem.objects.all(),write_only=True)
    itemIdValue=serializers.CharField(source='item_id',read_only=True)
    itemName=serializers.CharField(source='item.name',read_only=True)
    itemImage=serializers.SerializerMethodField()
    itemCategory=serializers.CharField(source='item.category',read_only=True)
    campusBlock=serializers.CharField(source='item.campus_block',read_only=True)
    studentId=serializers.CharField(source='student_id',read_only=True)
    studentName=serializers.SerializerMethodField()
    studentUsername=serializers.CharField(source='student.username',read_only=True)
    verificationQuestion=serializers.CharField(source='item.verification_question',read_only=True)
    submittedAnswer=serializers.CharField(source='submitted_answer')
    decisionNote=serializers.CharField(source='decision_note',read_only=True)
    submittedAt=serializers.DateTimeField(source='submitted_at',read_only=True)
    updatedAt=serializers.DateTimeField(source='updated_at',read_only=True)
    class Meta:
        model=Claim
        fields=['id','itemId','itemIdValue','itemName','itemImage','itemCategory','campusBlock','studentId','studentName','studentUsername','verificationQuestion','submittedAnswer','status','decisionNote','submittedAt','updatedAt']
        read_only_fields=['status']
    def get_itemImage(self,obj): return obj.item.image.url if obj.item.image else obj.item.image_url or None
    def to_representation(self,instance):
        data=super().to_representation(instance)
        data['itemId']=str(instance.item_id)
        return data
    def get_studentName(self,obj): return obj.student.get_full_name() or obj.student.username
    def create(self,validated_data):
        validated_data['student']=self.context['request'].user
        return super().create(validated_data)

class NotificationSerializer(serializers.ModelSerializer):
    id=serializers.CharField(read_only=True)
    userId=serializers.CharField(source='user_id',read_only=True)
    roleTarget=serializers.SerializerMethodField()
    linkTo=serializers.CharField(source='link_to',read_only=True)
    createdAt=serializers.DateTimeField(source='created_at',read_only=True)
    class Meta:
        model=Notification
        fields=['id','userId','roleTarget','title','message','type','read','linkTo','createdAt']
    def get_roleTarget(self,obj): return 'admin' if obj.user.is_staff else 'student'

class CampusBlockSerializer(serializers.ModelSerializer):
    deskLocation=serializers.CharField(source='desk_location')
    openHours=serializers.CharField(source='open_hours')
    class Meta:
        model=CampusBlock
        fields=['id','code','name','description','coordinates','deskLocation','openHours']
