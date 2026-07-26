from django.contrib.auth.models import AbstractUser
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
import json


class User(AbstractUser):
    ROLE_CHOICES = [
        ('student', 'Student'),
        ('teacher', 'Teacher'),
        ('admin', 'Admin'),
        ('developer', 'Developer'),
        ('parent', 'Parent'),
    ]
    
    CURRICULUM_CHOICES = [
        ('cbc', 'CBC'),
        ('8-4-4', '8-4-4'),
    ]
    
    GRADE_CHOICES = [
        ('grade-7', 'Grade 7'),
        ('grade-8', 'Grade 8'),
        ('grade-9', 'Grade 9'),
        ('form-1', 'Form 1'),
        ('form-2', 'Form 2'),
        ('form-3', 'Form 3'),
        ('form-4', 'Form 4'),
        ('grade-10', 'Grade 10'),
    ]
    
    phone = models.CharField(max_length=20, unique=True, null=True, blank=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='student')
    curriculum = models.CharField(max_length=10, choices=CURRICULUM_CHOICES, null=True, blank=True)
    grade = models.CharField(max_length=20, choices=GRADE_CHOICES, null=True, blank=True)
    grade_locked = models.BooleanField(default=False, help_text='Grade assignment is immutable after account creation')
    avatar = models.URLField(max_length=500, blank=True)
    study_streak = models.IntegerField(default=0)
    mastery_points = models.IntegerField(default=0)
    joined_at = models.DateTimeField(auto_now_add=True)
    last_active = models.DateTimeField(auto_now=True)
    
    # Student-specific fields
    legal_first_name = models.CharField(max_length=100, blank=True, help_text='Full legal first name')
    legal_last_name = models.CharField(max_length=100, blank=True, help_text='Full legal last name')
    guardian_name = models.CharField(max_length=200, blank=True, help_text='Full name of guardian')
    guardian_phone = models.CharField(max_length=20, blank=True, help_text='Guardian contact phone')
    guardian_relationship = models.CharField(max_length=50, blank=True, help_text='Relationship to student')
    
    # Teacher-specific fields
    teacher_code = models.CharField(max_length=20, unique=True, null=True, blank=True, help_text='Unique teacher identifier')
    predetermined_password = models.CharField(max_length=128, blank=True, help_text='Predetermined password for teacher login')
    full_name = models.CharField(max_length=200, blank=True, help_text='Comprehensive full name of the instructor')
    tsc_number = models.CharField(max_length=50, unique=True, null=True, blank=True, help_text='Teacher Service Commission (TSC) identification number')
    teaching_subjects = models.JSONField(default=list, blank=True, help_text='List of subjects designated for instruction')
    remuneration_per_lesson = models.DecimalField(max_digits=10, decimal_places=2, default=0.00, help_text='Remuneration structure delineated on a per-lesson basis')
    
    # Parent-specific fields
    linked_students = models.ManyToManyField('self', through='ParentStudentLink', symmetrical=False, related_name='parents', blank=True)
    
    class Meta:
        db_table = 'users'
    
    def __str__(self):
        return f"{self.username} ({self.role})"


class ParentStudentLink(models.Model):
    """Model to link parent accounts to their children (students)"""
    parent = models.ForeignKey(User, on_delete=models.CASCADE, related_name='parent_links')
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='student_links', limit_choices_to={'role': 'student'})
    relationship = models.CharField(max_length=50, default='parent', help_text='Relationship to student')
    is_primary = models.BooleanField(default=False, help_text='Primary parent for notifications')
    can_make_payments = models.BooleanField(default=True, help_text='Can make payments for this student')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'parent_student_links'
        unique_together = ['parent', 'student']
    
    def __str__(self):
        return f"{self.parent.username} -> {self.student.username}"


class Subject(models.Model):
    name = models.CharField(max_length=100, unique=True)
    code = models.CharField(max_length=20, unique=True)
    curriculum = models.CharField(max_length=10, choices=User.CURRICULUM_CHOICES)
    description = models.TextField(blank=True)
    
    class Meta:
        db_table = 'subjects'
    
    def __str__(self):
        return self.name


class Course(models.Model):
    CATEGORY_CHOICES = [
        ('programming', 'Programming'),
        ('mathematics', 'Mathematics'),
        ('science', 'Science'),
        ('languages', 'Languages'),
        ('other', 'Other'),
    ]
    
    title = models.CharField(max_length=200)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    instructor = models.CharField(max_length=100)
    description = models.TextField()
    thumbnail = models.URLField(max_length=500, blank=True)
    subject = models.ForeignKey(Subject, on_delete=models.SET_NULL, null=True, blank=True)
    grade = models.CharField(max_length=20, choices=User.GRADE_CHOICES, null=True, blank=True)
    curriculum = models.CharField(max_length=10, choices=User.CURRICULUM_CHOICES, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'courses'
        ordering = ['-created_at']
    
    def __str__(self):
        return self.title


class Lesson(models.Model):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='lessons')
    title = models.CharField(max_length=200)
    description = models.TextField()
    video_url = models.URLField(max_length=500)
    duration = models.IntegerField(help_text='Duration in seconds')
    order = models.IntegerField(default=0)
    
    class Meta:
        db_table = 'lessons'
        ordering = ['order']
    
    def __str__(self):
        return f"{self.course.title} - {self.title}"


class TimestampQuiz(models.Model):
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE, related_name='quizzes')
    timestamp = models.IntegerField(help_text='Timestamp in seconds')
    question = models.TextField()
    options = models.JSONField(help_text='Array of answer options')
    correct_index = models.IntegerField(validators=[MinValueValidator(0), MaxValueValidator(3)])
    explanation = models.TextField(blank=True)
    
    class Meta:
        db_table = 'timestamp_quizzes'
    
    def __str__(self):
        return f"Quiz at {self.timestamp}s in {self.lesson.title}"


class StudentProgress(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='progress')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='student_progress')
    completed_lessons = models.JSONField(default=list, help_text='List of lesson IDs')
    completed_quizzes = models.JSONField(default=list, help_text='List of quiz IDs')
    quiz_scores = models.JSONField(default=dict, help_text='Dict of quiz_id -> score')
    current_lesson = models.ForeignKey(Lesson, on_delete=models.SET_NULL, null=True, blank=True)
    last_position = models.IntegerField(default=0, help_text='Last video position in seconds')
    is_completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'student_progress'
        unique_together = ['user', 'course']
    
    def __str__(self):
        return f"{self.user.username} - {self.course.title}"


class Badge(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField()
    icon = models.CharField(max_length=50, blank=True)
    requirement = models.TextField(help_text='How to earn this badge')
    points = models.IntegerField(default=0)
    
    class Meta:
        db_table = 'badges'
    
    def __str__(self):
        return self.name


class UserBadge(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='badges')
    badge = models.ForeignKey(Badge, on_delete=models.CASCADE)
    earned_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'user_badges'
        unique_together = ['user', 'badge']
    
    def __str__(self):
        return f"{self.user.username} - {self.badge.name}"


class LiveSession(models.Model):
    STATUS_CHOICES = [
        ('offline', 'Offline'),
        ('live', 'Live'),
        ('ended', 'Ended'),
        ('archived', 'Archived'),
    ]
    
    title = models.CharField(max_length=200)
    instructor = models.ForeignKey(User, on_delete=models.CASCADE, related_name='hosted_sessions')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='offline')
    subject = models.CharField(max_length=100, blank=True)
    duration_minutes = models.IntegerField(null=True, blank=True)
    started_at = models.DateTimeField(null=True, blank=True)
    ended_at = models.DateTimeField(null=True, blank=True)
    recording_url = models.URLField(max_length=500, blank=True, help_text='URL to the recorded session for later viewing')
    class_obj = models.ForeignKey('Class', on_delete=models.SET_NULL, null=True, blank=True, related_name='live_sessions', help_text='Associated class for this session')
    is_public = models.BooleanField(default=True, help_text='Whether archived sessions are available to students')
    
    class Meta:
        db_table = 'live_sessions'
        ordering = ['-started_at']
    
    def __str__(self):
        return f"{self.title} ({self.status})"


class LivePoll(models.Model):
    session = models.ForeignKey(LiveSession, on_delete=models.CASCADE, related_name='polls')
    question = models.TextField()
    options = models.JSONField(help_text='Array of answer options')
    correct_index = models.IntegerField(validators=[MinValueValidator(0), MaxValueValidator(3)])
    votes = models.JSONField(default=list, help_text='Array of vote counts')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'live_polls'
    
    def __str__(self):
        return f"Poll: {self.question[:50]}..."


class Class(models.Model):
    DAY_CHOICES = [
        ('monday', 'Monday'),
        ('tuesday', 'Tuesday'),
        ('wednesday', 'Wednesday'),
        ('thursday', 'Thursday'),
        ('friday', 'Friday'),
        ('saturday', 'Saturday'),
        ('sunday', 'Sunday'),
    ]
    
    name = models.CharField(max_length=200, unique=True)
    grade = models.CharField(max_length=20, choices=User.GRADE_CHOICES)
    curriculum = models.CharField(max_length=10, choices=User.CURRICULUM_CHOICES)
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='classes')
    teacher = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_classes', limit_choices_to={'role': 'teacher'})
    room_number = models.CharField(max_length=50, blank=True)
    day_of_week = models.CharField(max_length=20, choices=DAY_CHOICES)
    start_time = models.TimeField()
    end_time = models.TimeField()
    max_students = models.IntegerField(default=40)
    current_students = models.IntegerField(default=0)
    fee_per_session = models.DecimalField(max_digits=10, decimal_places=2, default=0.00, help_text='Fee per class session')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'classes'
        ordering = ['day_of_week', 'start_time']
    
    def __str__(self):
        return f"{self.name} ({self.grade})"


class ClassEnrollment(models.Model):
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='enrollments', limit_choices_to={'role': 'student'})
    class_obj = models.ForeignKey(Class, on_delete=models.CASCADE, related_name='enrollments')
    enrolled_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    fee_paid = models.DecimalField(max_digits=10, decimal_places=2, default=0.00, help_text='Amount paid for this class')
    fee_balance = models.DecimalField(max_digits=10, decimal_places=2, default=0.00, help_text='Remaining balance for this class')
    payment_status = models.CharField(max_length=20, choices=[('pending', 'Pending'), ('partial', 'Partial'), ('paid', 'Paid')], default='pending')
    paid_by_parent = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='payments_made', limit_choices_to={'role': 'parent'}, help_text='Parent who made the payment')
    
    class Meta:
        db_table = 'class_enrollments'
        unique_together = ['student', 'class_obj']
    
    def __str__(self):
        return f"{self.student.username} - {self.class_obj.name}"
    
    def save(self, *args, **kwargs):
        # Calculate balance if not provided
        if self.fee_paid >= self.class_obj.fee_per_session:
            self.fee_balance = 0
            self.payment_status = 'paid'
        elif self.fee_paid > 0:
            self.fee_balance = self.class_obj.fee_per_session - self.fee_paid
            self.payment_status = 'partial'
        else:
            self.fee_balance = self.class_obj.fee_per_session
            self.payment_status = 'pending'
        super().save(*args, **kwargs)


class FinancialAPIConfig(models.Model):
    PROVIDER_CHOICES = [
        ('mpesa', 'M-Pesa'),
        ('airtel', 'Airtel Money'),
        ('telkom', 'Telkom'),
    ]
    
    provider = models.CharField(max_length=20, choices=PROVIDER_CHOICES, unique=True)
    consumer_key = models.CharField(max_length=200, blank=True)
    consumer_secret = models.CharField(max_length=200, blank=True)
    passkey = models.CharField(max_length=200, blank=True)
    shortcode = models.CharField(max_length=20, blank=True)
    environment = models.CharField(max_length=20, choices=[('sandbox', 'Sandbox'), ('production', 'Production')], default='sandbox')
    callback_url = models.URLField(max_length=500, blank=True)
    is_active = models.BooleanField(default=False)
    configured_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, limit_choices_to={'role': 'developer'})
    configured_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'financial_api_configs'
    
    def __str__(self):
        return f"{self.provider} ({self.environment})"


class SalaryPayment(models.Model):
    PAYMENT_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('cancelled', 'Cancelled'),
    ]
    
    PAYMENT_METHOD_CHOICES = [
        ('mpesa', 'M-Pesa'),
        ('bank_transfer', 'Bank Transfer'),
        ('cash', 'Cash'),
        ('check', 'Check'),
    ]
    
    teacher = models.ForeignKey(User, on_delete=models.CASCADE, related_name='salary_payments', limit_choices_to={'role': 'teacher'})
    payment_period_start = models.DateField(help_text='Start date of the payment period')
    payment_period_end = models.DateField(help_text='End date of the payment period')
    total_lessons_taught = models.IntegerField(default=0, help_text='Total number of lessons taught during the period')
    rate_per_lesson = models.DecimalField(max_digits=10, decimal_places=2, help_text='Rate per lesson for this payment period')
    gross_amount = models.DecimalField(max_digits=12, decimal_places=2, help_text='Gross payment amount before deductions')
    deductions = models.DecimalField(max_digits=12, decimal_places=2, default=0.00, help_text='Total deductions (taxes, advances, etc.)')
    net_amount = models.DecimalField(max_digits=12, decimal_places=2, help_text='Net amount to be paid')
    payment_method = models.CharField(max_length=20, choices=PAYMENT_METHOD_CHOICES, default='mpesa')
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default='pending')
    transaction_reference = models.CharField(max_length=100, unique=True, null=True, blank=True, help_text='Transaction reference from payment provider')
    payment_date = models.DateTimeField(null=True, blank=True, help_text='Date when payment was processed')
    processed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='processed_payments', limit_choices_to={'role__in': ['admin', 'developer']})
    notes = models.TextField(blank=True, help_text='Additional notes or remarks')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'salary_payments'
        ordering = ['-payment_period_end', '-created_at']
    
    def __str__(self):
        return f"{self.teacher.username} - {self.payment_period_end} ({self.payment_status})"
    
    def save(self, *args, **kwargs):
        # Calculate net amount if not provided
        if not self.net_amount:
            self.net_amount = self.gross_amount - self.deductions
        super().save(*args, **kwargs)


class TeacherAttendance(models.Model):
    """Track teacher attendance for classes"""
    teacher = models.ForeignKey(User, on_delete=models.CASCADE, related_name='attendance_records', limit_choices_to={'role': 'teacher'})
    class_obj = models.ForeignKey(Class, on_delete=models.CASCADE, related_name='attendance_records')
    date = models.DateField(help_text='Date of attendance')
    check_in_time = models.TimeField(null=True, blank=True, help_text='Time teacher checked in')
    check_out_time = models.TimeField(null=True, blank=True, help_text='Time teacher checked out')
    status = models.CharField(max_length=20, choices=[('present', 'Present'), ('absent', 'Absent'), ('late', 'Late')], default='present')
    notes = models.TextField(blank=True, help_text='Additional notes about attendance')
    marked_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='marked_attendance', limit_choices_to={'role__in': ['admin', 'teacher']})
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'teacher_attendance'
        unique_together = ['teacher', 'class_obj', 'date']
    
    def __str__(self):
        return f"{self.teacher.username} - {self.class_obj.name} ({self.date})"


class TeacherQuiz(models.Model):
    """Quizzes created by teachers for students"""
    QUESTION_TYPE_CHOICES = [
        ('multiple_choice', 'Multiple Choice'),
        ('structured', 'Structured Response'),
        ('essay', 'Essay'),
        ('fill_blank', 'Fill in the Blank'),
    ]
    
    teacher = models.ForeignKey(User, on_delete=models.CASCADE, related_name='created_quizzes', limit_choices_to={'role': 'teacher'})
    class_obj = models.ForeignKey(Class, on_delete=models.CASCADE, related_name='quizzes', null=True, blank=True)
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    question_type = models.CharField(max_length=20, choices=QUESTION_TYPE_CHOICES, default='multiple_choice')
    questions = models.JSONField(help_text='Array of question objects with options and correct answers')
    total_marks = models.IntegerField(default=100)
    duration_minutes = models.IntegerField(default=30, help_text='Time limit for quiz')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'teacher_quizzes'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.title} by {self.teacher.username}"


class QuizSubmission(models.Model):
    """Student submissions for teacher quizzes"""
    quiz = models.ForeignKey(TeacherQuiz, on_delete=models.CASCADE, related_name='submissions')
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='quiz_submissions', limit_choices_to={'role': 'student'})
    answers = models.JSONField(help_text='Student answers to quiz questions')
    score = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True, help_text='Score obtained')
    percentage = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True, help_text='Percentage score')
    ai_marked = models.BooleanField(default=False, help_text='Whether AI has marked this submission')
    ai_feedback = models.TextField(blank=True, help_text='AI-generated feedback')
    teacher_reviewed = models.BooleanField(default=False, help_text='Whether teacher has reviewed this')
    teacher_feedback = models.TextField(blank=True, help_text='Teacher feedback and recommendations')
    teacher_recommendation = models.CharField(max_length=20, choices=[('excellent', 'Excellent'), ('good', 'Good'), ('satisfactory', 'Satisfactory'), ('needs_improvement', 'Needs Improvement')], blank=True)
    submitted_at = models.DateTimeField(auto_now_add=True)
    marked_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        db_table = 'quiz_submissions'
        unique_together = ['quiz', 'student']
    
    def __str__(self):
        return f"{self.student.username} - {self.quiz.title}"


class Certificate(models.Model):
    """Certificates awarded to students"""
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='certificates', limit_choices_to={'role': 'student'})
    class_obj = models.ForeignKey(Class, on_delete=models.SET_NULL, null=True, blank=True, related_name='certificates')
    quiz_submission = models.ForeignKey(QuizSubmission, on_delete=models.SET_NULL, null=True, blank=True, related_name='certificate')
    title = models.CharField(max_length=200, help_text='Certificate title')
    description = models.TextField(blank=True, help_text='Certificate description')
    template = models.ImageField(upload_to='certificate_templates/', blank=True, null=True, help_text='Custom certificate template')
    issued_date = models.DateTimeField(auto_now_add=True)
    expiry_date = models.DateField(null=True, blank=True, help_text='Certificate expiry date')
    certificate_number = models.CharField(max_length=50, unique=True, help_text='Unique certificate identifier')
    is_active = models.BooleanField(default=True)
    admin_signed = models.BooleanField(default=False, help_text='Whether admin has digitally signed')
    signed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='signed_certificates', limit_choices_to={'role': 'admin'})
    signed_at = models.DateTimeField(null=True, blank=True)
    pdf_url = models.URLField(max_length=500, blank=True, help_text='URL to generated PDF certificate')
    
    class Meta:
        db_table = 'certificates'
        ordering = ['-issued_date']
    
    def __str__(self):
        return f"{self.title} - {self.student.username}"


class Notification(models.Model):
    """System notifications for users"""
    NOTIFICATION_TYPE_CHOICES = [
        ('payment', 'Payment'),
        ('enrollment', 'Enrollment'),
        ('quiz', 'Quiz'),
        ('certificate', 'Certificate'),
        ('attendance', 'Attendance'),
        ('general', 'General'),
    ]
    
    recipient = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    notification_type = models.CharField(max_length=20, choices=NOTIFICATION_TYPE_CHOICES)
    title = models.CharField(max_length=200)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    action_url = models.URLField(max_length=500, blank=True, help_text='URL to navigate to when clicked')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'notifications'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.title} - {self.recipient.username}"
