from django.urls import path
from ..views import live

urlpatterns = [
    path('active/', live.get_active_session, name='get_active_session'),
    path('create/', live.create_session, name='create_session'),
    path('<int:session_id>/update/', live.update_session, name='update_session'),
    path('<int:session_id>/end/', live.end_session, name='end_session'),
    path('poll/create/', live.create_poll, name='create_poll'),
    path('poll/<int:poll_id>/vote/', live.vote_poll, name='vote_poll'),
    path('poll/<int:poll_id>/close/', live.close_poll, name='close_poll'),
]
