from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from core.models import Course, Lesson, TimestampQuiz, Subject
import json

User = get_user_model()


class Command(BaseCommand):
    help = 'Import courses from JSON file or create sample courses for testing'

    def add_arguments(self, parser):
        parser.add_argument('--file', type=str, help='Path to JSON file with course data')
        parser.add_argument('--sample', action='store_true', help='Create sample courses')

    def handle(self, *args, **options):
        if options.get('sample'):
            self.create_sample_courses()
        elif options.get('file'):
            self.import_from_file(options['file'])
        else:
            self.stdout.write(self.style.WARNING('Please specify --file or --sample'))

    def create_sample_courses(self):
        self.stdout.write('Creating sample courses...')
        
        # Get or create subjects
        math_subject, _ = Subject.objects.get_or_create(
            code='MATH',
            defaults={
                'name': 'Mathematics',
                'curriculum': 'cbc',
                'description': 'Mathematics'
            }
        )
        
        # Create a sample course
        course = Course.objects.create(
            title='Mathematics: Linear Inequalities & Matrices',
            category='Mathematics',
            instructor='Mrs. Amina Omondi',
            description='Kenyan CBC Senior School Grade 10 Mathematics syllabus covering linear inequalities on the Cartesian plane, simultaneous inequalities region shading, and introduction to matrix transformations.',
            subject=math_subject,
            grade='grade-10',
            curriculum='cbc'
        )
        
        # Create lessons
        lesson1 = Lesson.objects.create(
            course=course,
            title='Introduction to Linear Inequalities',
            description='Learn about linear inequalities and how to graph them on the Cartesian plane.',
            video_url='https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
            duration=15,
            order=1
        )
        
        # Create quiz for lesson
        TimestampQuiz.objects.create(
            lesson=lesson1,
            timestamp=5,
            question='What is the primary role of an API in Client-Server architecture?',
            options=[
                'To permanently store binary media on the hard drive',
                'To act as a secure communication bridge between client and server',
                'To re-render the Virtual DOM in React components',
                'To act as a physical fiber-optic connection'
            ],
            correct_index=1,
            explanation='An API acts as a gateway that allows frontend clients to request and exchange data securely with server backends.'
        )
        
        self.stdout.write(self.style.SUCCESS(f'Created sample course: {course.title}'))

    def import_from_file(self, file_path):
        self.stdout.write(f'Importing courses from {file_path}...')
        
        try:
            with open(file_path, 'r') as f:
                courses_data = json.load(f)
            
            for course_data in courses_data:
                # Create or get subject
                subject_code = course_data.get('subject_code', 'GEN')
                subject, _ = Subject.objects.get_or_create(
                    code=subject_code,
                    defaults={
                        'name': course_data.get('subject', 'General'),
                        'curriculum': course_data.get('curriculum', 'cbc'),
                        'description': course_data.get('subject', 'General')
                    }
                )
                
                # Create course
                course = Course.objects.create(
                    title=course_data['title'],
                    category=course_data.get('category', 'General'),
                    instructor=course_data.get('instructor', 'Staff'),
                    description=course_data.get('description', ''),
                    subject=subject,
                    grade=course_data.get('grade'),
                    curriculum=course_data.get('curriculum'),
                    thumbnail=course_data.get('thumbnail')
                )
                
                # Create lessons
                for lesson_data in course_data.get('lessons', []):
                    lesson = Lesson.objects.create(
                        course=course,
                        title=lesson_data['title'],
                        description=lesson_data.get('description', ''),
                        video_url=lesson_data['video_url'],
                        duration=lesson_data['duration'],
                        order=lesson_data.get('order', 0)
                    )
                    
                    # Create quizzes
                    for quiz_data in lesson_data.get('timestampQuizzes', []):
                        TimestampQuiz.objects.create(
                            lesson=lesson,
                            timestamp=quiz_data['timestamp'],
                            question=quiz_data['question'],
                            options=quiz_data['options'],
                            correct_index=quiz_data['correctIndex'],
                            explanation=quiz_data.get('explanation', '')
                        )
                
                self.stdout.write(self.style.SUCCESS(f'Imported: {course.title}'))
        
        except FileNotFoundError:
            self.stdout.write(self.style.ERROR(f'File not found: {file_path}'))
        except json.JSONDecodeError:
            self.stdout.write(self.style.ERROR('Invalid JSON format'))
        except Exception as e:
            self.stdout.write(self.style.ERROR(f'Error: {str(e)}'))
