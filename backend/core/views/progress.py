from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import get_user_model
from ..models import Course, StudentProgress, Badge, UserBadge
from ..serializers import StudentProgressSerializer, ProgressUpdateSerializer, UserBadgeSerializer

User = get_user_model()


@api_view(['GET'])
def get_user_progress(request):
    # For development: allow anonymous access
    # TODO: Re-enable authentication for production
    # if not request.user.is_authenticated:
    #     return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)
    
    # For development, return empty progress if not authenticated
    if not request.user.is_authenticated:
        return Response([])
    
    progress = StudentProgress.objects.filter(user=request.user).select_related('course')
    serializer = StudentProgressSerializer(progress, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def get_course_progress(request, course_id):
    if not request.user.is_authenticated:
        return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)
    
    try:
        progress = StudentProgress.objects.get(user=request.user, course_id=course_id)
        serializer = StudentProgressSerializer(progress)
        return Response(serializer.data)
    except StudentProgress.DoesNotExist:
        return Response({'error': 'Progress not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
def update_progress(request):
    if not request.user.is_authenticated:
        return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)
    
    course_id = request.data.get('course_id')
    
    try:
        course = Course.objects.get(id=course_id)
        progress, created = StudentProgress.objects.get_or_create(
            user=request.user,
            course=course,
            defaults={
                'completed_lessons': [],
                'completed_quizzes': [],
                'quiz_scores': {},
                'last_position': 0
            }
        )
        
        serializer = ProgressUpdateSerializer(progress, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(StudentProgressSerializer(progress).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except Course.DoesNotExist:
        return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
def reset_progress(request):
    if not request.user.is_authenticated:
        return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)
    
    course_id = request.data.get('course_id')
    
    try:
        progress = StudentProgress.objects.get(user=request.user, course_id=course_id)
        progress.completed_lessons = []
        progress.completed_quizzes = []
        progress.quiz_scores = {}
        progress.last_position = 0
        progress.is_completed = False
        progress.completed_at = None
        progress.save()
        return Response(StudentProgressSerializer(progress).data)
    except StudentProgress.DoesNotExist:
        return Response({'error': 'Progress not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
def get_user_badges(request):
    if not request.user.is_authenticated:
        return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)
    
    badges = UserBadge.objects.filter(user=request.user).select_related('badge')
    serializer = UserBadgeSerializer(badges, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def get_all_badges(request):
    badges = Badge.objects.all()
    from ..serializers import BadgeSerializer
    serializer = BadgeSerializer(badges, many=True)
    return Response(serializer.data)
