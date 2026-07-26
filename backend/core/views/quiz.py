from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings
from ..serializers import QuizGenerationSerializer
import google.generativeai as genai


@api_view(['POST'])
def generate_quiz(request):
    if not settings.GEMINI_API_KEY:
        return Response({'error': 'GEMINI_API_KEY not configured'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    serializer = QuizGenerationSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        course_title = serializer.validated_data['course_title']
        lesson_title = serializer.validated_data['lesson_title']
        lesson_description = serializer.validated_data['lesson_description']
        num_questions = serializer.validated_data.get('num_questions', 5)
        
        prompt = f"""Generate {num_questions} multiple choice quiz questions for the lesson "{lesson_title}" 
        in the course "{course_title}".
        Lesson description: {lesson_description}
        
        Return the response in this exact JSON format:
        {{
            "questions": [
                {{
                    "question": "Question text here",
                    "options": ["Option A", "Option B", "Option C", "Option D"],
                    "correctIndex": 0,
                    "explanation": "Explanation for why this is correct"
                }}
            ]
        }}
        
        Ensure questions are relevant to the lesson content and vary in difficulty."""
        
        response = model.generate_content(prompt)
        
        import json
        try:
            quiz_data = json.loads(response.text)
            return Response(quiz_data)
        except json.JSONDecodeError:
            return Response({'error': 'Failed to parse AI response'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
