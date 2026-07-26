from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import get_user_model
from ..models import LiveSession, LivePoll
from ..serializers import LiveSessionSerializer, LivePollSerializer

User = get_user_model()


@api_view(['GET'])
def get_active_session(request):
    try:
        session = LiveSession.objects.filter(status='live').first()
        if session:
            serializer = LiveSessionSerializer(session)
            return Response(serializer.data)
        return Response({'isLiveActive': False, 'liveTitle': '', 'activePoll': None})
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
def create_session(request):
    if not request.user.is_authenticated or request.user.role not in ['teacher', 'admin', 'developer']:
        return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    
    serializer = LiveSessionSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(instructor=request.user, status='live')
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
def update_session(request, session_id):
    if not request.user.is_authenticated or request.user.role not in ['teacher', 'admin', 'developer']:
        return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    
    try:
        session = LiveSession.objects.get(id=session_id)
        serializer = LiveSessionSerializer(session, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except LiveSession.DoesNotExist:
        return Response({'error': 'Session not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
def end_session(request, session_id):
    if not request.user.is_authenticated or request.user.role not in ['teacher', 'admin', 'developer']:
        return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    
    try:
        session = LiveSession.objects.get(id=session_id)
        session.status = 'ended'
        session.ended_at = timezone.now()
        session.save()
        return Response({'message': 'Session ended'})
    except LiveSession.DoesNotExist:
        return Response({'error': 'Session not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
def create_poll(request):
    if not request.user.is_authenticated or request.user.role not in ['teacher', 'admin', 'developer']:
        return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    
    session_id = request.data.get('session_id')
    try:
        session = LiveSession.objects.get(id=session_id, status='live')
        serializer = LivePollSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(session=session)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except LiveSession.DoesNotExist:
        return Response({'error': 'Active session not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
def vote_poll(request, poll_id):
    if not request.user.is_authenticated:
        return Response({'error': 'Unauthorized'}, status=status.HTTP_401_UNAUTHORIZED)
    
    option_index = request.data.get('option_index')
    try:
        poll = LivePoll.objects.get(id=poll_id, is_active=True)
        votes = poll.votes if poll.votes else [0] * len(poll.options)
        if 0 <= option_index < len(votes):
            votes[option_index] += 1
            poll.votes = votes
            poll.save()
            return Response({'votes': votes})
        return Response({'error': 'Invalid option'}, status=status.HTTP_400_BAD_REQUEST)
    except LivePoll.DoesNotExist:
        return Response({'error': 'Poll not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
def close_poll(request, poll_id):
    if not request.user.is_authenticated or request.user.role not in ['teacher', 'admin', 'developer']:
        return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    
    try:
        poll = LivePoll.objects.get(id=poll_id)
        poll.is_active = False
        poll.save()
        return Response({'message': 'Poll closed'})
    except LivePoll.DoesNotExist:
        return Response({'error': 'Poll not found'}, status=status.HTTP_404_NOT_FOUND)
