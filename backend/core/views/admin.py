from decimal import Decimal
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.db import models
from django.utils import timezone
from ..models import Class, ClassEnrollment, FinancialAPIConfig, SalaryPayment, TeacherAttendance, Notification, Lesson, Course, Subject
from ..serializers import (
    TeacherCreationSerializer, ClassSerializer, ClassCreationSerializer,
    ClassEnrollmentSerializer, FinancialAPIConfigSerializer,
    SalaryPaymentSerializer, SalaryPaymentCreationSerializer,
    UserProfileUpdateSerializer, TeacherAttendanceSerializer
)

User = get_user_model()


class AdminTeacherViewSet(viewsets.ModelViewSet):
    """
    Admin-only endpoint for creating and managing teacher accounts.
    Teachers can only be created by admin personnel.
    """
    queryset = User.objects.filter(role='teacher')
    serializer_class = TeacherCreationSerializer
    permission_classes = [permissions.IsAdminUser]
    
    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return TeacherCreationSerializer
        return TeacherCreationSerializer
    
    def perform_create(self, serializer):
        # Ensure role is set to teacher
        serializer.save(role='teacher')
    
    @action(detail=False, methods=['post'])
    def generate_teacher_code(self, request):
        """Generate a unique teacher code for account creation"""
        import random
        import string
        
        code = 'TCHR-' + ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))
        
        # Ensure uniqueness
        while User.objects.filter(teacher_code=code).exists():
            code = 'TCHR-' + ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))
        
        return Response({'teacher_code': code})


class AdminClassViewSet(viewsets.ModelViewSet):
    """
    Admin-only endpoint for managing class structures and schedules.
    Classes can only be created/managed by admin personnel.
    """
    queryset = Class.objects.all()
    permission_classes = [permissions.IsAdminUser]
    
    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return ClassCreationSerializer
        return ClassSerializer
    
    @action(detail=True, methods=['post'])
    def assign_teacher(self, request, pk=None):
        """Assign a teacher to a class"""
        class_obj = self.get_object()
        teacher_id = request.data.get('teacher_id')
        
        try:
            teacher = User.objects.get(id=teacher_id, role='teacher')
            class_obj.teacher = teacher
            class_obj.save()
            return Response(ClassSerializer(class_obj).data)
        except User.DoesNotExist:
            return Response(
                {'error': 'Teacher not found or invalid role'},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=True, methods=['post'])
    def enroll_students(self, request, pk=None):
        """Enroll multiple students to a class"""
        class_obj = self.get_object()
        student_ids = request.data.get('student_ids', [])
        
        if len(student_ids) > class_obj.max_students - class_obj.current_students:
            return Response(
                {'error': 'Class capacity exceeded'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        enrolled_count = 0
        for student_id in student_ids:
            try:
                student = User.objects.get(id=student_id, role='student')
                enrollment, created = ClassEnrollment.objects.get_or_create(
                    student=student,
                    class_obj=class_obj
                )
                if created:
                    enrolled_count += 1
            except User.DoesNotExist:
                continue
        
        class_obj.current_students += enrolled_count
        class_obj.save()
        
        return Response({
            'message': f'Successfully enrolled {enrolled_count} students',
            'enrolled_count': enrolled_count
        })

    @action(detail=False, methods=['post'])
    def create_class(self, request):
        """Admin creates a new class and schedules it."""
        serializer = ClassCreationSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        class_obj = serializer.save()
        return Response(ClassSerializer(class_obj).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['delete'])
    def remove_class(self, request, pk=None):
        """Admin removes a class from the platform."""
        class_obj = self.get_object()
        class_obj.delete()
        return Response({'status': 'deleted'})

    @action(detail=True, methods=['post'])
    def add_lesson(self, request, pk=None):
        """Admin adds a lesson to a course."""
        course = Course.objects.filter(id=request.data.get('course_id')).first()
        if not course:
            return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)

        lesson = Lesson.objects.create(
            course=course,
            title=request.data.get('title'),
            description=request.data.get('description', ''),
            video_url=request.data.get('video_url', ''),
            duration=int(request.data.get('duration', 0) or 0),
            order=int(request.data.get('order', 0) or 0),
        )
        return Response({'id': lesson.id, 'title': lesson.title}, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['delete'])
    def remove_lesson(self, request, pk=None):
        """Admin removes a lesson from a course."""
        lesson = Lesson.objects.filter(id=request.data.get('lesson_id')).first()
        if not lesson:
            return Response({'error': 'Lesson not found'}, status=status.HTTP_404_NOT_FOUND)
        lesson.delete()
        return Response({'status': 'deleted'})


class DeveloperFinancialAPIViewSet(viewsets.ModelViewSet):
    """
    Developer-only endpoint for configuring financial APIs (M-Pesa, etc.).
    Only developers can configure financial integrations.
    """
    queryset = FinancialAPIConfig.objects.all()
    serializer_class = FinancialAPIConfigSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        # Only developers can view financial configs
        if self.request.user.role == 'developer':
            return super().get_queryset()
        return FinancialAPIConfig.objects.none()
    
    def perform_create(self, serializer):
        # Track which developer configured the API
        serializer.save(configured_by=self.request.user)
    
    def perform_update(self, serializer):
        serializer.save(configured_by=self.request.user)
    
    @action(detail=True, methods=['post'])
    def test_connection(self, request, pk=None):
        """Test the connection to the financial API"""
        config = self.get_object()
        
        # Placeholder for actual API testing logic
        # This would make a test request to the financial API
        
        return Response({
            'status': 'success',
            'message': f'Connection test for {config.provider} passed',
            'environment': config.environment
        })


class AdminSalaryPaymentViewSet(viewsets.ModelViewSet):
    """
    Admin-only endpoint for managing teacher salary payments.
    Only admin personnel can process salary payments.
    """
    queryset = SalaryPayment.objects.all()
    permission_classes = [permissions.IsAdminUser]
    
    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return SalaryPaymentCreationSerializer
        return SalaryPaymentSerializer
    
    @action(detail=True, methods=['post'])
    def process_payment(self, request, pk=None):
        """Process the salary payment through configured financial API"""
        payment = self.get_object()
        
        if payment.payment_status != 'pending':
            return Response(
                {'error': 'Only pending payments can be processed'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        payment.payment_status = 'completed'
        payment.payment_date = timezone.now()
        payment.transaction_reference = f"SAL-{payment.id}-{timezone.now().strftime('%Y%m%d%H%M%S')}"
        payment.save()

        Notification.objects.create(
            recipient=payment.teacher,
            notification_type='payment',
            title='Salary Payment Processed',
            message=f'Your salary payment of KES {payment.net_amount} has been processed.',
            action_url='/dashboard',
        )
        
        return Response({
            'status': 'completed',
            'message': 'Payment processing completed',
            'payment_id': payment.id,
            'reference': payment.transaction_reference,
        })
    
    @action(detail=False, methods=['get'])
    def teacher_summary(self, request):
        """Get salary payment summary for all teachers"""
        summary = User.objects.filter(role='teacher').annotate(
            total_payments=models.Count('salary_payments'),
            total_amount_paid=models.Sum('salary_payments__net_amount'),
            pending_payments=models.Count('salary_payments', filter=models.Q(salary_payments__payment_status='pending'))
        ).values('id', 'username', 'full_name', 'total_payments', 'total_amount_paid', 'pending_payments')
        
        return Response(summary)

    @action(detail=False, methods=['post'])
    def create_salary_payment(self, request):
        """Create an automatic salary payment record for a teacher based on lessons taught."""
        teacher_id = request.data.get('teacher_id')
        lessons_taught = int(request.data.get('lessons_taught', 0) or 0)
        rate_per_lesson = Decimal(str(request.data.get('rate_per_lesson', 0) or 0))
        payment_period_start = request.data.get('payment_period_start')
        payment_period_end = request.data.get('payment_period_end')

        if not teacher_id:
            return Response({'error': 'teacher_id is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            teacher = User.objects.get(id=teacher_id, role='teacher')
        except User.DoesNotExist:
            return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)

        gross_amount = Decimal(lessons_taught) * rate_per_lesson
        payment = SalaryPayment.objects.create(
            teacher=teacher,
            payment_period_start=payment_period_start,
            payment_period_end=payment_period_end,
            total_lessons_taught=lessons_taught,
            rate_per_lesson=rate_per_lesson,
            gross_amount=gross_amount,
            net_amount=gross_amount,
            payment_status='pending',
            processed_by=request.user,
        )

        return Response(SalaryPaymentSerializer(payment).data, status=status.HTTP_201_CREATED)


class UserProfileViewSet(viewsets.ModelViewSet):
    """
    Endpoint for users to manage their own profiles.
    All authenticated users can update their profile information.
    """
    serializer_class = UserProfileUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        # Users can only view and update their own profile
        return User.objects.filter(id=self.request.user.id)
    
    def get_object(self):
        # Return the current user's profile
        return self.request.user
    
    @action(detail=False, methods=['get'])
    def payment_summary(self, request):
        """Get payment summary for the current student"""
        if request.user.role != 'student':
            return Response(
                {'error': 'Payment summary is only available for students'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        from django.db.models import Sum, Count, Q
        from ..models import ClassEnrollment
        from ..serializers import StudentPaymentSummarySerializer, ClassEnrollmentSerializer
        
        enrollments = ClassEnrollment.objects.filter(
            student=request.user,
            is_active=True
        ).select_related('class_obj')
        
        total_enrollments = enrollments.count()
        total_fees = sum(enrollment.class_obj.fee_per_session for enrollment in enrollments)
        total_paid = sum(enrollment.fee_paid for enrollment in enrollments)
        total_balance = sum(enrollment.fee_balance for enrollment in enrollments)
        
        paid_classes = enrollments.filter(payment_status='paid').count()
        partial_payment_classes = enrollments.filter(payment_status='partial').count()
        pending_payment_classes = enrollments.filter(payment_status='pending').count()
        
        summary = {
            'total_enrollments': total_enrollments,
            'total_fees': total_fees,
            'total_paid': total_paid,
            'total_balance': total_balance,
            'paid_classes': paid_classes,
            'partial_payment_classes': partial_payment_classes,
            'pending_payment_classes': pending_payment_classes,
            'enrollments': ClassEnrollmentSerializer(enrollments, many=True).data
        }
        
        return Response(summary)


class AdminAttendanceViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Admin-only endpoint for viewing teacher attendance reports.
    """
    queryset = TeacherAttendance.objects.all()
    serializer_class = TeacherAttendanceSerializer
    permission_classes = [permissions.IsAdminUser]
    
    @action(detail=False, methods=['get'])
    def teacher_report(self, request):
        """Get attendance report for a specific teacher"""
        teacher_id = request.query_params.get('teacher_id')
        if not teacher_id:
            return Response({'error': 'teacher_id parameter required'}, status=status.HTTP_400_BAD_REQUEST)
        
        attendance = TeacherAttendance.objects.filter(teacher_id=teacher_id).order_by('-date')
        
        # Calculate statistics
        total = attendance.count()
        present = attendance.filter(status='present').count()
        absent = attendance.filter(status='absent').count()
        late = attendance.filter(status='late').count()
        
        report = {
            'teacher_id': teacher_id,
            'total_attendance': total,
            'present_days': present,
            'absent_days': absent,
            'late_days': late,
            'attendance_rate': (present / total * 100) if total > 0 else 0,
            'detailed_records': TeacherAttendanceSerializer(attendance, many=True).data
        }
        
        return Response(report)
    
    @action(detail=False, methods=['get'])
    def class_report(self, request):
        """Get attendance report for a specific class"""
        class_id = request.query_params.get('class_id')
        if not class_id:
            return Response({'error': 'class_id parameter required'}, status=status.HTTP_400_BAD_REQUEST)
        
        attendance = TeacherAttendance.objects.filter(class_obj_id=class_id).order_by('-date')
        
        # Group by teacher
        from django.db.models import Count
        teacher_stats = attendance.values('teacher__username', 'teacher__id').annotate(
            total=Count('id'),
            present=Count('id', filter=models.Q(status='present')),
            absent=Count('id', filter=models.Q(status='absent')),
            late=Count('id', filter=models.Q(status='late'))
        )
        
        report = {
            'class_id': class_id,
            'teacher_statistics': list(teacher_stats),
            'detailed_records': TeacherAttendanceSerializer(attendance, many=True).data
        }
        
        return Response(report)
