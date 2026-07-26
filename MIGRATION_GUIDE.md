# Backend Migration Guide: Node.js to Django

## Overview
This document outlines the migration of the Teaching Academy backend from Node.js/Express to Django/Python.

## Completed Changes

### 1. Django Project Structure
- **Location**: `backend/` directory
- **Project Name**: `teaching_academy`
- **Main App**: `core`

### 2. Database Models
All data models have been migrated to Django ORM:

- **User** (extends AbstractUser)
  - Phone, role, curriculum, grade, avatar
  - Study streak, mastery points
  
- **Subject**
  - Kenyan curriculum subjects (CBC & 8-4-4)
  
- **Course**
  - Title, category, instructor, description
  - Links to Subject and Grade
  
- **Lesson**
  - Video lessons with duration and order
  - Links to Course
  
- **TimestampQuiz**
  - Quiz checkpoints within lessons
  - Questions, options, correct index, explanation
  
- **StudentProgress**
  - User progress tracking per course
  - Completed lessons, quizzes, scores
  - Last position, completion status
  
- **Badge** & **UserBadge**
  - Achievement system
  - Points and requirements
  
- **LiveSession** & **LivePoll**
  - Live classroom management
  - Interactive polls

### 3. API Endpoints
All REST API endpoints have been re-implemented:

#### Authentication
- `POST /api/auth/register/` - User registration
- `POST /api/auth/login/` - User login
- `POST /api/auth/staff/` - Staff login (admin/developer)
- `GET /api/auth/me/` - Current user
- `POST /api/auth/logout/` - Logout

#### Courses
- `GET /api/courses/` - List courses (filter by curriculum/grade/subject)
- `GET /api/courses/<id>/` - Course details
- `GET /api/courses/subjects/` - List subjects
- `POST /api/courses/create/` - Create course (teacher/admin)

#### Progress
- `GET /api/progress/` - User progress
- `GET /api/progress/<course_id>/` - Course progress
- `POST /api/progress/update/` - Update progress
- `POST /api/progress/reset/` - Reset progress
- `GET /api/progress/badges/` - User badges
- `GET /api/progress/badges/all/` - All badges

#### Chat & AI
- `POST /api/chat/` - AI chat with Gemini
- `POST /api/chat/explain/` - Concept explanation

#### Quiz
- `POST /api/quiz/generate/` - Generate AI quiz

#### Live Sessions
- `GET /api/live/active/` - Active session
- `POST /api/live/create/` - Create session
- `POST /api/live/<id>/update/` - Update session
- `POST /api/live/<id>/end/` - End session
- `POST /api/live/poll/create/` - Create poll
- `POST /api/live/poll/<id>/vote/` - Vote on poll
- `POST /api/live/poll/<id>/close/` - Close poll

### 4. WebSocket (Django Channels)
Real-time features implemented with Django Channels:

**Connection**: `ws://localhost:8000/ws/`

**Message Types**:
- `join` - Join classroom
- `stream:start` - Start live stream
- `stream:stop` - Stop live stream
- `poll:start` - Start poll
- `poll:stop` - Stop poll
- `chat` - Send chat message
- `reaction` - Send reaction
- `sticky_note` - Add sticky note

### 5. Frontend API Integration
Created `src/utils/api.ts` with typed API functions:
- `authAPI` - Authentication methods
- `coursesAPI` - Course management
- `progressAPI` - Progress tracking
- `chatAPI` - AI chat
- `quizAPI` - Quiz generation
- `liveAPI` - Live session management
- `createWebSocketConnection()` - WebSocket helper

Updated components:
- `App.tsx` - Progress sync, quiz generation
- `ChatPanel.tsx` - AI chat integration
- `LiveClassroom.tsx` - WebSocket connection
- `TeacherLiveControl.tsx` - WebSocket connection

### 6. Database Configuration
- **Development**: SQLite (default)
- **Production**: PostgreSQL (via DATABASE_URL env var)
- **Migrations**: Django ORM migrations

### 7. Environment Variables
Required environment variables (see `.env.example`):
```
DJANGO_SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173
DATABASE_URL=postgresql://user:password@localhost:5432/teaching_academy
GEMINI_API_KEY=your-gemini-api-key
ADMIN_CODE=ADMIN123
DEVELOPER_CODE=DEV123
```

Frontend variable:
```
VITE_API_URL=http://localhost:8000
```

## Setup Instructions

### Backend Setup
```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your values

# Run migrations
python manage.py makemigrations
python manage.py migrate

# Seed initial data
python manage.py seed_data

# Create superuser
python manage.py createsuperuser

# Run development server
python manage.py runserver
```

### Frontend Setup
```bash
# Configure API URL
cp .env.example .env
# Set VITE_API_URL=http://localhost:8000

# Install dependencies
npm install

# Run development server
npm run dev
```

## Key Differences from Node.js Backend

### Data Format
- **Node.js**: JSON files (users.json, progress.json)
- **Django**: SQL database (PostgreSQL/SQLite)

### Authentication
- **Node.js**: Custom phone-based auth
- **Django**: Session-based auth with custom User model

### WebSocket
- **Node.js**: `ws` library with in-memory state
- **Django**: Django Channels with channel layers

### AI Integration
- **Node.js**: Direct `@google/genai` calls
- **Django**: `google-generativeai` Python library

### API Response Format
- **Node.js**: Custom snake_case fields
- **Django**: DRF serializers (can customize)

## Testing the Migration

1. **Start Backend**: `python manage.py runserver`
2. **Start Frontend**: `npm run dev`
3. **Test Authentication**: Register/login via AuthPortal
4. **Test Progress**: Complete lessons, verify sync
5. **Test Chat**: Send messages to AI professor
6. **Test Live**: Join live classroom, WebSocket connection
7. **Test Admin**: Access admin panel at `/admin/`

## Remaining Tasks

1. **UI/UX Refinements** - Enhance frontend design
2. **Demo Data Removal** - Clean up sample courses
3. **Live Data Integration** - Connect to real data sources
4. **Production Deployment** - Configure for production

## Rollback Plan

If needed, the original Node.js backend (`server.ts`) can be restored by:
1. Reverting frontend API calls to original endpoints
2. Starting the Node.js server: `npm run dev` (original)
3. Removing Django backend directory

## Support

For issues during migration:
1. Check Django logs: `python manage.py runserver --verbosity=2`
2. Check browser console for frontend errors
3. Verify environment variables are set correctly
4. Ensure database migrations are applied
