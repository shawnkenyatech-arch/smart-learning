# Teaching Academy Backend - Django

## Setup Instructions

1. **Install Python Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

2. **Configure Environment Variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Run Migrations**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

4. **Create Superuser**
   ```bash
   python manage.py createsuperuser
   ```

5. **Run Development Server**
   ```bash
   python manage.py runserver
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register/` - Register new user
- `POST /api/auth/login/` - User login
- `POST /api/auth/staff/` - Staff login (admin/developer)
- `GET /api/auth/me/` - Get current user
- `POST /api/auth/logout/` - Logout

### Courses
- `GET /api/courses/` - List all courses
- `GET /api/courses/<id>/` - Get course details
- `GET /api/courses/subjects/` - List subjects
- `POST /api/courses/create/` - Create course (teacher/admin)

### Progress
- `GET /api/progress/` - Get user progress
- `GET /api/progress/<course_id>/` - Get course progress
- `POST /api/progress/update/` - Update progress
- `POST /api/progress/reset/` - Reset progress
- `GET /api/progress/badges/` - Get user badges

### Chat & AI
- `POST /api/chat/` - Chat with AI professor
- `POST /api/chat/explain/` - Explain concept

### Quiz
- `POST /api/quiz/generate/` - Generate AI quiz

### Live Sessions
- `GET /api/live/active/` - Get active session
- `POST /api/live/create/` - Create session
- `POST /api/live/<id>/update/` - Update session
- `POST /api/live/<id>/end/` - End session
- `POST /api/live/poll/create/` - Create poll
- `POST /api/live/poll/<id>/vote/` - Vote on poll
- `POST /api/live/poll/<id>/close/` - Close poll

## WebSocket Connection

Connect to: `ws://localhost:8000/ws/`

Message types:
- `join` - Join classroom
- `stream:start` - Start live stream
- `stream:stop` - Stop live stream
- `poll:start` - Start poll
- `poll:stop` - Stop poll
- `chat` - Send chat message
- `reaction` - Send reaction
- `sticky_note` - Add sticky note
