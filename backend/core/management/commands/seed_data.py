from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from core.models import Subject, Badge

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed initial data for the application'

    def handle(self, *args, **options):
        self.stdout.write('Seeding initial data...')
        
        # Seed Subjects
        subjects_data = [
            {'name': 'Mathematics', 'code': 'MATH', 'curriculum': 'cbc', 'description': 'Mathematics'},
            {'name': 'English', 'code': 'ENG', 'curriculum': 'cbc', 'description': 'English Language'},
            {'name': 'Kiswahili', 'code': 'KIS', 'curriculum': 'cbc', 'description': 'Kiswahili'},
            {'name': 'Science', 'code': 'SCI', 'curriculum': 'cbc', 'description': 'Integrated Science'},
            {'name': 'Social Studies', 'code': 'SST', 'curriculum': 'cbc', 'description': 'Social Studies'},
            {'name': 'Agriculture', 'code': 'AGR', 'curriculum': 'cbc', 'description': 'Agriculture'},
            {'name': 'Creative Arts', 'code': 'CAR', 'curriculum': 'cbc', 'description': 'Creative Arts'},
            {'name': 'Physics', 'code': 'PHY', 'curriculum': '8-4-4', 'description': 'Physics'},
            {'name': 'Chemistry', 'code': 'CHE', 'curriculum': '8-4-4', 'description': 'Chemistry'},
            {'name': 'Biology', 'code': 'BIO', 'curriculum': '8-4-4', 'description': 'Biology'},
            {'name': 'History', 'code': 'HIS', 'curriculum': '8-4-4', 'description': 'History'},
            {'name': 'Geography', 'code': 'GEO', 'curriculum': '8-4-4', 'description': 'Geography'},
            {'name': 'CRE', 'code': 'CRE', 'curriculum': '8-4-4', 'description': 'Christian Religious Education'},
            {'name': 'IRE', 'code': 'IRE', 'curriculum': '8-4-4', 'description': 'Islamic Religious Education'},
            {'name': 'Business Studies', 'code': 'BUS', 'curriculum': '8-4-4', 'description': 'Business Studies'},
            {'name': 'Computer Studies', 'code': 'CS', 'curriculum': '8-4-4', 'description': 'Computer Studies'},
        ]
        
        for subject_data in subjects_data:
            Subject.objects.get_or_create(
                code=subject_data['code'],
                defaults=subject_data
            )
        
        self.stdout.write(self.style.SUCCESS(f'Created {len(subjects_data)} subjects'))
        
        # Seed Badges
        badges_data = [
            {
                'name': 'First Steps',
                'description': 'Complete your first lesson',
                'icon': '🎯',
                'requirement': 'Complete 1 lesson',
                'points': 10
            },
            {
                'name': 'Quick Learner',
                'description': 'Complete 5 lessons in one day',
                'icon': '⚡',
                'requirement': 'Complete 5 lessons in 24 hours',
                'points': 50
            },
            {
                'name': 'Quiz Master',
                'description': 'Score 100% on 5 quizzes',
                'icon': '🏆',
                'requirement': 'Perfect score on 5 quizzes',
                'points': 100
            },
            {
                'name': 'Week Warrior',
                'description': 'Maintain a 7-day study streak',
                'icon': '🔥',
                'requirement': '7-day streak',
                'points': 75
            },
            {
                'name': 'Course Graduate',
                'description': 'Complete an entire course',
                'icon': '🎓',
                'requirement': 'Complete all lessons in a course',
                'points': 200
            },
            {
                'name': 'Knowledge Seeker',
                'description': 'Ask 10 questions to the AI professor',
                'icon': '🧠',
                'requirement': '10 chat interactions',
                'points': 30
            },
            {
                'name': 'Perfect Attendance',
                'description': 'Study for 30 consecutive days',
                'icon': '📅',
                'requirement': '30-day streak',
                'points': 150
            },
            {
                'name': 'Subject Expert',
                'description': 'Complete all courses in one subject',
                'icon': '📚',
                'requirement': 'Complete all courses in a subject',
                'points': 300
            },
        ]
        
        for badge_data in badges_data:
            Badge.objects.get_or_create(
                name=badge_data['name'],
                defaults=badge_data
            )
        
        self.stdout.write(self.style.SUCCESS(f'Created {len(badges_data)} badges'))
        
        self.stdout.write(self.style.SUCCESS('Initial data seeded successfully!'))
