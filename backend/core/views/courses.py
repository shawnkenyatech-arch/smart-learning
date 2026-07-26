from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from ..models import Course, Lesson, Subject, TimestampQuiz
from ..serializers import CourseSerializer, LessonSerializer, SubjectSerializer


@api_view(['GET'])
def list_courses(request):
    courses = Course.objects.filter(is_active=True)
    curriculum = request.query_params.get('curriculum')
    grade = request.query_params.get('grade')
    subject = request.query_params.get('subject')
    
    if curriculum:
        courses = courses.filter(curriculum=curriculum)
    if grade:
        courses = courses.filter(grade=grade)
    if subject:
        courses = courses.filter(subject__name__icontains=subject)
    
    serializer = CourseSerializer(courses, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def course_detail(request, course_id):
    try:
        course = Course.objects.get(id=course_id)
        serializer = CourseSerializer(course)
        return Response(serializer.data)
    except Course.DoesNotExist:
        return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
def list_subjects(request):
    subjects = Subject.objects.all()
    serializer = SubjectSerializer(subjects, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def lesson_detail(request, lesson_id):
    try:
        lesson = Lesson.objects.get(id=lesson_id)
        serializer = LessonSerializer(lesson)
        return Response(serializer.data)
    except Lesson.DoesNotExist:
        return Response({'error': 'Lesson not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
def create_course(request):
    if not request.user.is_staff and request.user.role not in ['teacher', 'admin', 'developer']:
        return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    
    serializer = CourseSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
