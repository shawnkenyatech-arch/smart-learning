from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings
from ..serializers import ChatRequestSerializer
import google.generativeai as genai


@api_view(['POST'])
def chat_with_ai(request):
    if not settings.GEMINI_API_KEY:
        return Response({'error': 'GEMINI_API_KEY not configured'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    serializer = ChatRequestSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        course_title = serializer.validated_data['course_title']
        video_title = serializer.validated_data['video_title']
        video_description = serializer.validated_data['video_description']
        timestamp = serializer.validated_data['timestamp']
        message = serializer.validated_data['message']
        chat_history = serializer.validated_data.get('chat_history', [])
        
        prompt = f"""You are an AI Professor for the course "{course_title}". 
        The current lesson is "{video_title}" at timestamp {timestamp}.
        Lesson description: {video_description}
        
        Student's question: {message}
        
        Provide a clear, educational response. If relevant to the lesson content, 
        reference the specific part of the video being watched. Keep responses 
        concise but informative (under 200 words)."""
        
        if chat_history:
            history_context = "\n\nPrevious conversation:\n"
            for item in chat_history:
                role = item.get('role', 'user')
                text = item.get('text', '')
                history_context += f"{role}: {text}\n"
            prompt += history_context
        
        response = model.generate_content(prompt)
        
        return Response({'text': response.text})
    
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
def explain_concept(request):
    if not settings.GEMINI_API_KEY:
        return Response({'error': 'GEMINI_API_KEY not configured'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    concept = request.data.get('concept', '')
    if not concept:
        return Response({'error': 'Concept is required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        prompt = f"""Explain the concept of "{concept}" in simple terms suitable for a student.
        Include:
        1. A clear definition
        2. A real-world example
        3. Common misconceptions
        Keep it under 250 words."""
        
        response = model.generate_content(prompt)
        return Response({'text': response.text})
    
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
