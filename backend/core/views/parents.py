from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from ..models import ParentStudentLink, ClassEnrollment, Notification
from ..serializers import ParentStudentLinkSerializer, ClassEnrollmentSerializer, NotificationSerializer

User = get_user_model()


class ParentViewSet(viewsets.ModelViewSet):
    """
    ViewSet for parent accounts to manage their linked students and payments
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        # Parents can only manage their own data
        return User.objects.filter(id=self.request.user.id)
    
    @action(detail=False, methods=['get'])
    def linked_students(self, request):
        """Get all students linked to this parent"""
        if request.user.role != 'parent':
            return Response({'error': 'Only parents can view linked students'}, status=status.HTTP_403_FORBIDDEN)
        
        links = ParentStudentLink.objects.filter(parent=request.user).select_related('student')
        serializer = ParentStudentLinkSerializer(links, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'])
    def link_student(self, request):
        """Link a student account to this parent"""
        if request.user.role != 'parent':
            return Response({'error': 'Only parents can link students'}, status=status.HTTP_403_FORBIDDEN)
        
        student_id = request.data.get('student_id')
        relationship = request.data.get('relationship', 'parent')
        is_primary = request.data.get('is_primary', False)
        
        try:
            student = User.objects.get(id=student_id, role='student')
            
            # Check if already linked
            if ParentStudentLink.objects.filter(parent=request.user, student=student).exists():
                return Response({'error': 'Student already linked'}, status=status.HTTP_400_BAD_REQUEST)
            
            link = ParentStudentLink.objects.create(
                parent=request.user,
                student=student,
                relationship=relationship,
                is_primary=is_primary
            )
            
            # Create notification for student
            Notification.objects.create(
                recipient=student,
                notification_type='enrollment',
                title='Parent Account Linked',
                message=f'{request.user.username} has been linked as your {relationship}',
                action_url='/dashboard'
            )
            
            serializer = ParentStudentLinkSerializer(link)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
            
        except User.DoesNotExist:
            return Response({'error': 'Student not found'}, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=False, methods=['post'])
    def make_payment(self, request):
        """Parent makes payment for student's class enrollment"""
        if request.user.role != 'parent':
            return Response({'error': 'Only parents can make payments'}, status=status.HTTP_403_FORBIDDEN)
        
        student_id = request.data.get('student_id')
        class_id = request.data.get('class_id')
        amount = request.data.get('amount')
        
        try:
            student = User.objects.get(id=student_id, role='student')
            from ..models import Class
            class_obj = Class.objects.get(id=class_id)
            
            # Check if parent is linked to student
            link = ParentStudentLink.objects.filter(parent=request.user, student=student).first()
            if not link or not link.can_make_payments:
                return Response({'error': 'Not authorized to make payments for this student'}, status=status.HTTP_403_FORBIDDEN)
            
            # Get or create enrollment
            enrollment, created = ClassEnrollment.objects.get_or_create(
                student=student,
                class_obj=class_obj,
                defaults={'fee_paid': 0.00, 'fee_balance': class_obj.fee_per_session, 'payment_status': 'pending'}
            )
            
            # Update payment
            enrollment.fee_paid += amount
            enrollment.paid_by_parent = request.user
            enrollment.save()
            
            # Create notifications
            Notification.objects.create(
                recipient=student,
                notification_type='payment',
                title='Payment Received',
                message=f'Payment of KES {amount} received for {class_obj.name}',
                action_url='/dashboard'
            )
            
            Notification.objects.create(
                recipient=request.user,
                notification_type='payment',
                title='Payment Successful',
                message=f'Payment of KES {amount} for {student.username} - {class_obj.name} completed',
                action_url='/dashboard'
            )
            
            serializer = ClassEnrollmentSerializer(enrollment)
            return Response(serializer.data)
            
        except User.DoesNotExist:
            return Response({'error': 'Student not found'}, status=status.HTTP_404_NOT_FOUND)
        except Class.DoesNotExist:
            return Response({'error': 'Class not found'}, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=False, methods=['get'])
    def notifications(self, request):
        """Get notifications for the parent"""
        notifications = Notification.objects.filter(recipient=request.user).order_by('-created_at')
        serializer = NotificationSerializer(notifications, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'])
    def mark_notification_read(self, request):
        """Mark notification as read"""
        notification_id = request.data.get('notification_id')
        try:
            notification = Notification.objects.get(id=notification_id, recipient=request.user)
            notification.is_read = True
            notification.save()
            return Response({'status': 'success'})
        except Notification.DoesNotExist:
            return Response({'error': 'Notification not found'}, status=status.HTTP_404_NOT_FOUND)
