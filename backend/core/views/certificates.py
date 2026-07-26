from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.core.files.storage import default_storage
from django.utils import timezone
from ..models import Certificate, QuizSubmission, Notification
from ..serializers import CertificateSerializer, QuizSubmissionSerializer

User = get_user_model()


class CertificateViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing certificates
    """
    queryset = Certificate.objects.all()
    serializer_class = CertificateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'student':
            return Certificate.objects.filter(student=user)
        elif user.role == 'teacher':
            # Teachers can see certificates for their classes
            from ..models import TeacherQuiz
            teacher_quizzes = TeacherQuiz.objects.filter(teacher=user)
            submissions = QuizSubmission.objects.filter(quiz__in=teacher_quizzes)
            return Certificate.objects.filter(quiz_submission__in=submissions)
        elif user.role in ['admin', 'developer']:
            return Certificate.objects.all()
        return Certificate.objects.none()
    
    @action(detail=True, methods=['post'])
    def sign_certificate(self, request, pk=None):
        """Admin digitally signs a certificate"""
        certificate = self.get_object()
        
        if request.user.role not in ['admin', 'developer']:
            return Response({'error': 'Only admins can sign certificates'}, status=status.HTTP_403_FORBIDDEN)
        
        if certificate.admin_signed:
            return Response({'error': 'Certificate already signed'}, status=status.HTTP_400_BAD_REQUEST)
        
        certificate.admin_signed = True
        certificate.signed_by = request.user
        certificate.signed_at = timezone.now()
        certificate.save()
        
        # Create notification for student
        from ..models import Notification
        Notification.objects.create(
            recipient=certificate.student,
            notification_type='certificate',
            title='Certificate Signed',
            message=f'Your certificate "{certificate.title}" has been signed and is now available',
            action_url='/dashboard'
        )
        
        serializer = CertificateSerializer(certificate)
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'])
    def upload_template(self, request):
        """Admin uploads custom certificate template"""
        if request.user.role not in ['admin', 'developer']:
            return Response({'error': 'Only admins can upload templates'}, status=status.HTTP_403_FORBIDDEN)
        
        template_file = request.FILES.get('template')
        if not template_file:
            return Response({'error': 'Template file required'}, status=status.HTTP_400_BAD_REQUEST)
        
        file_name = default_storage.save(f'certificate_templates/{template_file.name}', template_file)
        return Response({
            'status': 'success',
            'message': 'Template uploaded successfully',
            'filename': file_name,
        })
    
    @action(detail=False, methods=['get'])
    def pending_signatures(self, request):
        """Get certificates pending admin signature"""
        if request.user.role not in ['admin', 'developer']:
            return Response({'error': 'Only admins can view pending signatures'}, status=status.HTTP_403_FORBIDDEN)
        
        pending = Certificate.objects.filter(admin_signed=False, is_active=True)
        serializer = CertificateSerializer(pending, many=True)
        return Response(serializer.data)
