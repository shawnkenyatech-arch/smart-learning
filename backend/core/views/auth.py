from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import authenticate, login
from django.conf import settings
from ..serializers import UserSerializer, UserRegistrationSerializer
from django.contrib.auth import get_user_model

User = get_user_model()


@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):
    serializer = UserRegistrationSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_user(request):
    username = request.data.get('username')
    password = request.data.get('password')
    
    user = authenticate(username=username, password=password)
    if user:
        login(request, user)
        return Response(UserSerializer(user).data)
    return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['POST'])
@permission_classes([AllowAny])
def staff_login(request):
    code = request.data.get('code')
    role = request.data.get('role')
    
    if role == 'admin' and code == settings.ADMIN_CODE:
        user, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'role': 'admin',
                'email': 'admin@teachingacademy.com',
                'is_staff': True,
                'is_superuser': True
            }
        )
        if not created:
            user.role = 'admin'
            user.is_staff = True
            user.is_superuser = True
            user.save()
        return Response(UserSerializer(user).data)
    
    if role == 'developer' and code == settings.DEVELOPER_CODE:
        user, created = User.objects.get_or_create(
            username='developer',
            defaults={
                'role': 'developer',
                'email': 'dev@teachingacademy.com',
                'is_staff': True
            }
        )
        if not created:
            user.role = 'developer'
            user.is_staff = True
            user.save()
        return Response(UserSerializer(user).data)
    
    return Response({'error': 'Invalid code'}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['GET'])
def get_current_user(request):
    if request.user.is_authenticated:
        return Response(UserSerializer(request.user).data)
    return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['POST'])
def logout_user(request):
    from django.contrib.auth import logout
    logout(request)
    return Response({'message': 'Logged out successfully'})
