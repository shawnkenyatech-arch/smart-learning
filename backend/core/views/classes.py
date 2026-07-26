from decimal import Decimal
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.db import models
from django.utils import timezone
from ..models import Class, ClassEnrollment, LiveSession
from ..serializers import ClassSerializer, ClassCreationSerializer, ClassEnrollmentSerializer, LiveSessionSerializer

User = get_user_model()


class ClassViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing class information and enrollments.
    """
    queryset = Class.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return ClassCreationSerializer
        return ClassSerializer
    
    @action(detail=False, methods=['get'])
    def my_classes(self, request):
        """Get classes for the current user based on their grade"""
        if request.user.role == 'student':
            # Students can only see classes for their grade
            classes = Class.objects.filter(grade=request.user.grade, is_active=True)
        elif request.user.role == 'teacher':
            # Teachers can see classes they're assigned to
            classes = Class.objects.filter(teacher=request.user, is_active=True)
        else:
            # Admin and developers can see all classes
            classes = Class.objects.filter(is_active=True)
        
        serializer = ClassSerializer(classes, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def enroll(self, request, pk=None):
        """Enroll current student in a class"""
        if request.user.role != 'student':
            return Response(
                {'error': 'Only students can enroll in classes'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        class_obj = self.get_object()
        
        # Check if student's grade matches class grade
        if class_obj.grade != request.user.grade:
            return Response(
                {'error': 'Class grade does not match your grade'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Check if class is full
        if class_obj.current_students >= class_obj.max_students:
            return Response(
                {'error': 'Class is full'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create or get enrollment
        enrollment, created = ClassEnrollment.objects.get_or_create(
            student=request.user,
            class_obj=class_obj,
            defaults={
                'fee_paid': 0.00,
                'fee_balance': class_obj.fee_per_session,
                'payment_status': 'pending'
            }
        )
        
        if created:
            class_obj.current_students += 1
            class_obj.save()
        
        serializer = ClassEnrollmentSerializer(enrollment)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def latest(self, request):
        """Get the latest posted classes"""
        classes = Class.objects.filter(is_active=True).order_by('-created_at')[:10]
        serializer = ClassSerializer(classes, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def payment_summary(self, request):
        """Return the current student's class payment summary and live-access status."""
        if request.user.role != 'student':
            return Response({
                'total_enrollments': 0,
                'total_fees': 0,
                'total_paid': 0,
                'total_balance': 0,
                'paid_classes': 0,
                'partial_payment_classes': 0,
                'pending_payment_classes': 0,
                'can_access_live': True,
                'enrollments': [],
            })

        enrollments = ClassEnrollment.objects.filter(student=request.user, is_active=True).select_related('class_obj')
        total_fees = sum(enrollment.class_obj.fee_per_session for enrollment in enrollments)
        total_paid = sum(enrollment.fee_paid for enrollment in enrollments)
        total_balance = sum(enrollment.fee_balance for enrollment in enrollments)

        return Response({
            'total_enrollments': enrollments.count(),
            'total_fees': float(total_fees),
            'total_paid': float(total_paid),
            'total_balance': float(total_balance),
            'paid_classes': enrollments.filter(payment_status='paid').count(),
            'partial_payment_classes': enrollments.filter(payment_status='partial').count(),
            'pending_payment_classes': enrollments.filter(payment_status='pending').count(),
            'can_access_live': total_balance <= 0,
            'enrollments': ClassEnrollmentSerializer(enrollments, many=True).data,
        })

    @action(detail=False, methods=['post'])
    def initiate_mpesa_payment(self, request):
        """Create a simple sandbox-safe M-Pesa STK push request payload for a class fee."""
        if request.user.role != 'student':
            return Response({'error': 'Only students can initiate class payments'}, status=status.HTTP_403_FORBIDDEN)

        class_id = request.data.get('class_id')
        amount = request.data.get('amount')
        phone = request.data.get('phone') or request.user.guardian_phone or request.user.phone

        if not class_id:
            return Response({'error': 'class_id is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            class_obj = Class.objects.get(id=class_id)
        except Class.DoesNotExist:
            return Response({'error': 'Class not found'}, status=status.HTTP_404_NOT_FOUND)

        enrollment, _ = ClassEnrollment.objects.get_or_create(
            student=request.user,
            class_obj=class_obj,
            defaults={
                'fee_paid': Decimal('0.00'),
                'fee_balance': class_obj.fee_per_session,
                'payment_status': 'pending',
            }
        )

        payment_amount = Decimal(str(amount or class_obj.fee_per_session))
        transaction_reference = f"SIM-{request.user.id}-{class_obj.id}-{timezone.now().strftime('%Y%m%d%H%M%S')}"

        enrollment.fee_paid = Decimal('0.00')
        enrollment.fee_balance = class_obj.fee_per_session
        enrollment.payment_status = 'pending'
        enrollment.save()

        return Response({
            'status': 'pending',
            'message': 'STK push request prepared for the guardian phone. Connect real M-Pesa credentials to send a live push.',
            'transaction_reference': transaction_reference,
            'phone': phone,
            'amount': str(payment_amount),
            'class_name': class_obj.name,
            'provider': 'mpesa',
        })


class LiveSessionAccessViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for managing live session access with payment verification.
    """
    queryset = LiveSession.objects.all()
    serializer_class = LiveSessionSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    @action(detail=True, methods=['get'])
    def check_access(self, request, pk=None):
        """Check if user has access to a live session based on payment"""
        session = self.get_object()
        
        if request.user.role in ['admin', 'developer']:
            return Response({'has_access': True, 'reason': 'Administrator access'})
        
        if request.user.role == 'teacher':
            # Teachers can access their own sessions
            if session.instructor == request.user:
                return Response({'has_access': True, 'reason': 'Session instructor'})
            return Response({'has_access': False, 'reason': 'Not the session instructor'})
        
        if request.user.role == 'student':
            # Students must be enrolled in the associated class and have paid
            if not session.class_obj:
                return Response({'has_access': False, 'reason': 'No associated class'})
            
            try:
                enrollment = ClassEnrollment.objects.get(
                    student=request.user,
                    class_obj=session.class_obj,
                    is_active=True
                )
                
                if enrollment.payment_status == 'paid':
                    return Response({'has_access': True, 'reason': 'Payment verified'})
                else:
                    return Response({
                        'has_access': False,
                        'reason': 'Payment required',
                        'payment_status': enrollment.payment_status,
                        'fee_balance': enrollment.fee_balance
                    })
            except ClassEnrollment.DoesNotExist:
                return Response({'has_access': False, 'reason': 'Not enrolled in class'})
        
        return Response({'has_access': False, 'reason': 'Unauthorized role'})
    
    @action(detail=False, methods=['get'])
    def archived(self, request):
        """Get archived live sessions for viewing"""
        if request.user.role == 'student':
            # Students can only see archived sessions from their enrolled classes
            enrolled_classes = ClassEnrollment.objects.filter(
                student=request.user,
                is_active=True,
                payment_status='paid'
            ).values_list('class_obj', flat=True)
            
            sessions = LiveSession.objects.filter(
                class_obj__in=enrolled_classes,
                status='archived',
                is_public=True
            ).order_by('-ended_at')
        else:
            # Admin, developers, and teachers can see all archived sessions
            sessions = LiveSession.objects.filter(
                status='archived',
                is_public=True
            ).order_by('-ended_at')
        
        serializer = LiveSessionSerializer(sessions, many=True)
        return Response(serializer.data)
