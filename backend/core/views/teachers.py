from decimal import Decimal
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.db.models import Count, Sum, Q
from django.utils import timezone
from ..models import TeacherAttendance, TeacherQuiz, QuizSubmission, Class, SalaryPayment, Certificate, Notification
from ..serializers import TeacherAttendanceSerializer, TeacherQuizSerializer, QuizSubmissionSerializer, ClassSerializer

User = get_user_model()


class TeacherDashboardViewSet(viewsets.ViewSet):
    """
    ViewSet for teacher dashboard functionality
    """
    permission_classes = [permissions.IsAuthenticated]
    
    @action(detail=False, methods=['get'])
    def my_classes(self, request):
        """Get classes assigned to the teacher"""
        if request.user.role != 'teacher':
            return Response({'error': 'Only teachers can view their classes'}, status=status.HTTP_403_FORBIDDEN)
        
        classes = Class.objects.filter(teacher=request.user, is_active=True)
        serializer = ClassSerializer(classes, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def attendance_summary(self, request):
        """Get attendance summary for the teacher"""
        if request.user.role != 'teacher':
            return Response({'error': 'Only teachers can view attendance'}, status=status.HTTP_403_FORBIDDEN)
        
        attendance = TeacherAttendance.objects.filter(teacher=request.user)
        
        summary = {
            'total_records': attendance.count(),
            'present': attendance.filter(status='present').count(),
            'absent': attendance.filter(status='absent').count(),
            'late': attendance.filter(status='late').count(),
            'recent_attendance': TeacherAttendanceSerializer(attendance.order_by('-date')[:10], many=True).data
        }
        
        return Response(summary)
    
    @action(detail=False, methods=['get'])
    def my_quizzes(self, request):
        """Get quizzes created by the teacher"""
        if request.user.role != 'teacher':
            return Response({'error': 'Only teachers can view their quizzes'}, status=status.HTTP_403_FORBIDDEN)
        
        quizzes = TeacherQuiz.objects.filter(teacher=request.user, is_active=True)
        serializer = TeacherQuizSerializer(quizzes, many=True)
        return Response(serializer.data)


class TeacherAttendanceViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing teacher attendance
    """
    queryset = TeacherAttendance.objects.all()
    serializer_class = TeacherAttendanceSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'teacher':
            return TeacherAttendance.objects.filter(teacher=user)
        elif user.role in ['admin', 'developer']:
            return TeacherAttendance.objects.all()
        return TeacherAttendance.objects.none()
    
    @action(detail=False, methods=['post'])
    def check_in(self, request):
        """Teacher checks in for a class"""
        if request.user.role != 'teacher':
            return Response({'error': 'Only teachers can check in'}, status=status.HTTP_403_FORBIDDEN)
        
        class_id = request.data.get('class_id')
        from django.utils import timezone
        from datetime import datetime
        
        try:
            class_obj = Class.objects.get(id=class_id, teacher=request.user)
            today = timezone.now().date()
            
            # Check if already checked in today
            existing = TeacherAttendance.objects.filter(
                teacher=request.user,
                class_obj=class_obj,
                date=today
            ).first()
            
            if existing:
                return Response({'error': 'Already checked in today'}, status=status.HTTP_400_BAD_REQUEST)
            
            attendance = TeacherAttendance.objects.create(
                teacher=request.user,
                class_obj=class_obj,
                date=today,
                check_in_time=datetime.now().time(),
                status='present',
                marked_by=request.user
            )
            
            serializer = TeacherAttendanceSerializer(attendance)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
            
        except Class.DoesNotExist:
            return Response({'error': 'Class not found or not assigned to you'}, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=True, methods=['post'])
    def check_out(self, request, pk=None):
        """Teacher checks out from a class"""
        attendance = self.get_object()
        from datetime import datetime
        
        if attendance.teacher != request.user:
            return Response({'error': 'Can only check out from your own attendance'}, status=status.HTTP_403_FORBIDDEN)
        
        attendance.check_out_time = datetime.now().time()
        attendance.save()
        
        serializer = TeacherAttendanceSerializer(attendance)
        return Response(serializer.data)


class TeacherQuizViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing teacher-created quizzes
    """
    queryset = TeacherQuiz.objects.all()
    serializer_class = TeacherQuizSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'teacher':
            return TeacherQuiz.objects.filter(teacher=user)
        elif user.role in ['admin', 'developer']:
            return TeacherQuiz.objects.all()
        return TeacherQuiz.objects.none()
    
    def perform_create(self, serializer):
        serializer.save(teacher=self.request.user)
    
    @action(detail=True, methods=['post'])
    def submit(self, request, pk=None):
        """Student submits quiz answers"""
        quiz = self.get_object()
        
        if request.user.role != 'student':
            return Response({'error': 'Only students can submit quizzes'}, status=status.HTTP_403_FORBIDDEN)
        
        answers = request.data.get('answers')
        
        # Check if already submitted
        if QuizSubmission.objects.filter(quiz=quiz, student=request.user).exists():
            return Response({'error': 'Already submitted this quiz'}, status=status.HTTP_400_BAD_REQUEST)
        
        submission = QuizSubmission.objects.create(
            quiz=quiz,
            student=request.user,
            answers=answers
        )

        # Trigger AI grading for structured and multiple-choice quizzes.
        auto_score = Decimal('0.00')
        if quiz.question_type == 'multiple_choice':
            for index, answer in enumerate(answers.values() if isinstance(answers, dict) else []):
                if answer == quiz.questions[index].get('correct_answer'):
                    auto_score += Decimal('10')
        elif quiz.question_type == 'structured':
            expected_answers = [item.get('expected_answer', '').strip().lower() for item in quiz.questions]
            student_answers = [str(answer).strip().lower() for answer in answers.values()] if isinstance(answers, dict) else []
            for expected, student_answer in zip(expected_answers, student_answers):
                if expected and student_answer and expected in student_answer:
                    auto_score += Decimal('10')

        total_marks = quiz.total_marks or 100
        if auto_score > 0:
            submission.score = auto_score
            submission.percentage = (auto_score / Decimal(total_marks)) * Decimal('100')
            submission.ai_marked = True
            submission.ai_feedback = 'Auto-marked by the system based on the expected answers.'
            submission.save()

            if submission.percentage >= Decimal('70'):
                Certificate.objects.create(
                    student=request.user,
                    class_obj=quiz.class_obj,
                    quiz_submission=submission,
                    title=f"Certificate of Completion - {quiz.title}",
                    description=f"Awarded for achieving {submission.percentage}% in {quiz.title}",
                    certificate_number=f"CERT-{quiz.id}-{request.user.id}",
                    admin_signed=False,
                )

                Notification.objects.create(
                    recipient=request.user,
                    notification_type='certificate',
                    title='Certificate Awarded',
                    message=f'You have earned a certificate for {quiz.title}',
                    action_url='/dashboard',
                )

        serializer = QuizSubmissionSerializer(submission)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class QuizSubmissionViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing quiz submissions and teacher reviews
    """
    queryset = QuizSubmission.objects.all()
    serializer_class = QuizSubmissionSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'student':
            return QuizSubmission.objects.filter(student=user)
        elif user.role == 'teacher':
            # Teachers can see submissions for their quizzes
            teacher_quizzes = TeacherQuiz.objects.filter(teacher=user)
            return QuizSubmission.objects.filter(quiz__in=teacher_quizzes)
        elif user.role in ['admin', 'developer']:
            return QuizSubmission.objects.all()
        return QuizSubmission.objects.none()
    
    @action(detail=True, methods=['post'])
    def teacher_review(self, request, pk=None):
        """Teacher reviews and provides feedback on submission"""
        submission = self.get_object()
        
        if request.user.role != 'teacher':
            return Response({'error': 'Only teachers can review submissions'}, status=status.HTTP_403_FORBIDDEN)
        
        if submission.quiz.teacher != request.user:
            return Response({'error': 'Can only review your own quiz submissions'}, status=status.HTTP_403_FORBIDDEN)
        
        feedback = request.data.get('feedback')
        recommendation = request.data.get('recommendation')
        score = request.data.get('score')
        
        submission.teacher_feedback = feedback
        submission.teacher_recommendation = recommendation
        if score:
            submission.score = score
            submission.percentage = (score / submission.quiz.total_marks) * 100
        submission.teacher_reviewed = True
        submission.marked_at = timezone.now()
        submission.save()
        
        if submission.percentage >= Decimal('70') and submission.teacher_recommendation in ['excellent', 'good']:
            self._award_certificate(submission)
        
        serializer = QuizSubmissionSerializer(submission)
        return Response(serializer.data)
    
    def _award_certificate(self, submission):
        """Award certificate to student for good performance"""
        from ..models import Certificate
        import uuid
        
        Certificate.objects.create(
            student=submission.student,
            class_obj=submission.quiz.class_obj,
            quiz_submission=submission,
            title=f"Certificate of Completion - {submission.quiz.title}",
            description=f"Awarded for achieving {submission.percentage}% in {submission.quiz.title}",
            certificate_number=str(uuid.uuid4())[:20].upper()
        )

        Notification.objects.create(
            recipient=submission.student,
            notification_type='certificate',
            title='Certificate Awarded',
            message=f'You have earned a certificate for {submission.quiz.title}',
            action_url='/dashboard'
        )
