from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import (
    Subject, Course, Lesson, TimestampQuiz, StudentProgress,
    Badge, UserBadge, LiveSession, LivePoll, Class, ClassEnrollment, FinancialAPIConfig, SalaryPayment,
    ParentStudentLink, TeacherAttendance, TeacherQuiz, QuizSubmission, Certificate, Notification
)

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'phone', 'role', 'curriculum',
                  'grade', 'grade_locked', 'avatar', 'study_streak', 'mastery_points',
                  'joined_at', 'legal_first_name', 'legal_last_name',
                  'guardian_name', 'guardian_phone', 'guardian_relationship',
                  'teacher_code', 'full_name', 'tsc_number', 'teaching_subjects',
                  'remuneration_per_lesson']
        read_only_fields = ['id', 'joined_at', 'grade_locked']


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, style={'input_type': 'password'})
    
    class Meta:
        model = User
        fields = ['username', 'email', 'phone', 'password', 'role', 'curriculum', 'grade',
                  'legal_first_name', 'legal_last_name', 'guardian_name',
                  'guardian_phone', 'guardian_relationship']
    
    def validate(self, data):
        # For students, require legal names and guardian info
        if data.get('role') == 'student':
            if not data.get('legal_first_name'):
                raise serializers.ValidationError({"legal_first_name": "Legal first name is required for students"})
            if not data.get('legal_last_name'):
                raise serializers.ValidationError({"legal_last_name": "Legal last name is required for students"})
            if not data.get('guardian_name'):
                raise serializers.ValidationError({"guardian_name": "Guardian name is required for students"})
            if not data.get('guardian_phone'):
                raise serializers.ValidationError({"guardian_phone": "Guardian phone is required for students"})
            if not data.get('guardian_relationship'):
                raise serializers.ValidationError({"guardian_relationship": "Guardian relationship is required for students"})
        
        # Lock grade after creation
        if data.get('grade'):
            data['grade_locked'] = True
        
        return data
    
    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User.objects.create_user(**validated_data)
        user.set_password(password)
        user.save()
        return user


class TeacherCreationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, style={'input_type': 'password'})
    
    class Meta:
        model = User
        fields = ['username', 'email', 'phone', 'password', 'teacher_code', 'predetermined_password',
                  'full_name', 'tsc_number', 'teaching_subjects', 'remuneration_per_lesson']
    
    def validate(self, data):
        # For teachers, require TSC number and full name
        if not data.get('full_name'):
            raise serializers.ValidationError({"full_name": "Comprehensive full name is required for teachers"})
        if not data.get('tsc_number'):
            raise serializers.ValidationError({"tsc_number": "TSC identification number is required for teachers"})
        if not data.get('teaching_subjects'):
            raise serializers.ValidationError({"teaching_subjects": "Teaching subjects are required for teachers"})
        return data
    
    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User.objects.create_user(**validated_data)
        user.set_password(password)
        user.role = 'teacher'
        user.save()
        return user


class SubjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subject
        fields = '__all__'


class TimestampQuizSerializer(serializers.ModelSerializer):
    class Meta:
        model = TimestampQuiz
        fields = '__all__'


class LessonSerializer(serializers.ModelSerializer):
    quizzes = TimestampQuizSerializer(many=True, read_only=True)
    
    class Meta:
        model = Lesson
        fields = '__all__'


class CourseSerializer(serializers.ModelSerializer):
    lessons = LessonSerializer(many=True, read_only=True)
    
    class Meta:
        model = Course
        fields = '__all__'


class StudentProgressSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    course = CourseSerializer(read_only=True)
    
    class Meta:
        model = StudentProgress
        fields = '__all__'


class ProgressUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProgress
        fields = ['completed_lessons', 'completed_quizzes', 'quiz_scores', 
                  'current_lesson', 'last_position', 'is_completed']


class BadgeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Badge
        fields = '__all__'


class UserBadgeSerializer(serializers.ModelSerializer):
    badge = BadgeSerializer(read_only=True)
    
    class Meta:
        model = UserBadge
        fields = '__all__'


class LivePollSerializer(serializers.ModelSerializer):
    class Meta:
        model = LivePoll
        fields = '__all__'


class LiveSessionSerializer(serializers.ModelSerializer):
    polls = LivePollSerializer(many=True, read_only=True)
    instructor = UserSerializer(read_only=True)
    
    class Meta:
        model = LiveSession
        fields = '__all__'


class ChatRequestSerializer(serializers.Serializer):
    course_title = serializers.CharField()
    video_title = serializers.CharField()
    video_description = serializers.CharField()
    timestamp = serializers.CharField()
    message = serializers.CharField()
    chat_history = serializers.ListField(child=serializers.DictField(), required=False)


class QuizGenerationSerializer(serializers.Serializer):
    course_title = serializers.CharField()
    lesson_title = serializers.CharField()
    lesson_description = serializers.CharField()
    num_questions = serializers.IntegerField(default=5)


class ClassSerializer(serializers.ModelSerializer):
    teacher = UserSerializer(read_only=True)
    subject = SubjectSerializer(read_only=True)
    
    class Meta:
        model = Class
        fields = '__all__'


class ClassCreationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Class
        fields = '__all__'


class ClassEnrollmentSerializer(serializers.ModelSerializer):
    student = UserSerializer(read_only=True)
    class_obj = ClassSerializer(read_only=True)
    
    class Meta:
        model = ClassEnrollment
        fields = '__all__'


class StudentPaymentSummarySerializer(serializers.Serializer):
    """Serializer for student payment summary"""
    total_enrollments = serializers.IntegerField()
    total_fees = serializers.DecimalField(max_digits=12, decimal_places=2)
    total_paid = serializers.DecimalField(max_digits=12, decimal_places=2)
    total_balance = serializers.DecimalField(max_digits=12, decimal_places=2)
    paid_classes = serializers.IntegerField()
    partial_payment_classes = serializers.IntegerField()
    pending_payment_classes = serializers.IntegerField()
    enrollments = ClassEnrollmentSerializer(many=True)


class FinancialAPIConfigSerializer(serializers.ModelSerializer):
    configured_by = UserSerializer(read_only=True)
    
    class Meta:
        model = FinancialAPIConfig
        fields = '__all__'
        read_only_fields = ['configured_by', 'configured_at', 'updated_at']


class OTPLoginSerializer(serializers.Serializer):
    phone = serializers.CharField(required=True)
    otp = serializers.CharField(required=True)
    password = serializers.CharField(required=False, allow_blank=True)


class UserProfileUpdateSerializer(serializers.ModelSerializer):
    """Serializer for users to update their own profile"""
    class Meta:
        model = User
        fields = ['email', 'phone', 'avatar', 'legal_first_name', 'legal_last_name',
                  'guardian_name', 'guardian_phone', 'guardian_relationship',
                  'full_name', 'tsc_number', 'teaching_subjects']
    
    def validate(self, data):
        user = self.context['request'].user
        
        # Students can only update student-specific fields
        if user.role == 'student':
            allowed_fields = {'legal_first_name', 'legal_last_name', 'guardian_name',
                             'guardian_phone', 'guardian_relationship', 'email', 'phone', 'avatar'}
            for field in data.keys():
                if field not in allowed_fields:
                    raise serializers.ValidationError({field: f"Students cannot update {field}"})
        
        # Teachers can only update teacher-specific fields
        elif user.role == 'teacher':
            allowed_fields = {'full_name', 'tsc_number', 'teaching_subjects', 'email', 'phone', 'avatar'}
            for field in data.keys():
                if field not in allowed_fields:
                    raise serializers.ValidationError({field: f"Teachers cannot update {field}"})
        
        return data


class SalaryPaymentSerializer(serializers.ModelSerializer):
    teacher = UserSerializer(read_only=True)
    processed_by = UserSerializer(read_only=True)
    
    class Meta:
        model = SalaryPayment
        fields = '__all__'
        read_only_fields = ['teacher', 'processed_by', 'created_at', 'updated_at']


class SalaryPaymentCreationSerializer(serializers.ModelSerializer):
    class Meta:
        model = SalaryPayment
        fields = '__all__'
        read_only_fields = ['processed_by', 'transaction_reference', 'payment_date', 'created_at', 'updated_at']
    
    def create(self, validated_data):
        validated_data['processed_by'] = self.context['request'].user
        return super().create(validated_data)


class ParentStudentLinkSerializer(serializers.ModelSerializer):
    parent = UserSerializer(read_only=True)
    student = UserSerializer(read_only=True)
    
    class Meta:
        model = ParentStudentLink
        fields = '__all__'
        read_only_fields = ['created_at']


class TeacherAttendanceSerializer(serializers.ModelSerializer):
    teacher = UserSerializer(read_only=True)
    class_obj = ClassSerializer(read_only=True)
    marked_by = UserSerializer(read_only=True)
    
    class Meta:
        model = TeacherAttendance
        fields = '__all__'
        read_only_fields = ['created_at']


class TeacherQuizSerializer(serializers.ModelSerializer):
    teacher = UserSerializer(read_only=True)
    class_obj = ClassSerializer(read_only=True)
    
    class Meta:
        model = TeacherQuiz
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at']


class QuizSubmissionSerializer(serializers.ModelSerializer):
    quiz = TeacherQuizSerializer(read_only=True)
    student = UserSerializer(read_only=True)
    
    class Meta:
        model = QuizSubmission
        fields = '__all__'
        read_only_fields = ['submitted_at', 'marked_at']


class CertificateSerializer(serializers.ModelSerializer):
    student = UserSerializer(read_only=True)
    class_obj = ClassSerializer(read_only=True)
    quiz_submission = QuizSubmissionSerializer(read_only=True)
    signed_by = UserSerializer(read_only=True)
    
    class Meta:
        model = Certificate
        fields = '__all__'
        read_only_fields = ['issued_date', 'signed_at']


class NotificationSerializer(serializers.ModelSerializer):
    recipient = UserSerializer(read_only=True)
    
    class Meta:
        model = Notification
        fields = '__all__'
        read_only_fields = ['created_at']
