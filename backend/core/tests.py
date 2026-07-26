from decimal import Decimal
from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIRequestFactory, force_authenticate

from .models import Class, ClassEnrollment, ParentStudentLink, Subject, TeacherQuiz, QuizSubmission
from .views.parents import ParentViewSet
from .views.teachers import TeacherQuizViewSet

User = get_user_model()


class WorkflowTests(TestCase):
    def setUp(self):
        self.factory = APIRequestFactory()
        self.subject = Subject.objects.create(name='Mathematics', code='MATH', curriculum='cbc')
        self.teacher = User.objects.create_user(username='teacher1', password='secret', role='teacher', phone='254700000001')
        self.student = User.objects.create_user(username='student1', password='secret', role='student', phone='254700000002', legal_first_name='Jane', legal_last_name='Doe', guardian_name='John Doe', guardian_phone='254700000003', guardian_relationship='Father')
        self.parent = User.objects.create_user(username='parent1', password='secret', role='parent', phone='254700000004')
        self.class_obj = Class.objects.create(
            name='Math Foundations',
            grade='grade-10',
            curriculum='cbc',
            subject=self.subject,
            teacher=self.teacher,
            day_of_week='monday',
            start_time='09:00:00',
            end_time='10:00:00',
            fee_per_session=Decimal('2500.00'),
        )
        ParentStudentLink.objects.create(parent=self.parent, student=self.student, is_primary=True)

    def test_parent_payment_creates_notification_and_updates_enrollment(self):
        view = ParentViewSet.as_view({'post': 'make_payment'})
        payload = {
            'student_id': self.student.id,
            'class_id': self.class_obj.id,
            'amount': '2500.00',
        }
        request = self.factory.post('/api/parents/make_payment/', payload, format='json')
        force_authenticate(request, user=self.parent)

        response = view(request)

        self.assertEqual(response.status_code, 200)
        enrollment = ClassEnrollment.objects.get(student=self.student, class_obj=self.class_obj)
        self.assertEqual(enrollment.payment_status, 'paid')
        self.assertEqual(enrollment.fee_balance, Decimal('0.00'))
        self.assertTrue(self.student.notifications.filter(notification_type='payment').exists())
        self.assertTrue(self.parent.notifications.filter(notification_type='payment').exists())

    def test_teacher_submission_is_ai_marked_and_certificate_is_awarded(self):
        quiz = TeacherQuiz.objects.create(
            teacher=self.teacher,
            class_obj=self.class_obj,
            title='Algebra Quiz',
            description='Structured response quiz',
            question_type='structured',
            questions=[{
                'prompt': 'What is the value of x in 2x + 4 = 10?',
                'expected_answer': '3',
                'marks': 10,
            }],
            total_marks=10,
        )
        view = TeacherQuizViewSet.as_view({'post': 'submit'})
        payload = {'answers': {'0': '3'}}
        request = self.factory.post(f'/api/teachers/quizzes/{quiz.id}/submit/', payload, format='json')
        force_authenticate(request, user=self.student)

        response = view(request, pk=quiz.id)

        self.assertEqual(response.status_code, 201)
        submission = QuizSubmission.objects.get(quiz=quiz, student=self.student)
        self.assertTrue(submission.ai_marked)
        self.assertEqual(submission.score, 10)
        self.assertEqual(submission.percentage, 100)
        self.assertTrue(self.student.certificates.exists())
