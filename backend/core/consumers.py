import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from ..models import LiveSession, LivePoll

User = get_user_model()


class LiveClassroomConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_group_name = 'live_classroom'
        
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        
        await self.accept()
        
        await self.send_initial_state()
    
    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )
    
    async def receive(self, text_data):
        text_data_json = json.loads(text_data)
        message_type = text_data_json.get('type')
        payload = text_data_json.get('payload', {})
        
        if message_type == 'join':
            await self.handle_join(payload)
        elif message_type == 'stream:start':
            await self.handle_stream_start(payload)
        elif message_type == 'stream:stop':
            await self.handle_stream_stop(payload)
        elif message_type == 'poll:start':
            await self.handle_poll_start(payload)
        elif message_type == 'poll:stop':
            await self.handle_poll_stop(payload)
        elif message_type == 'chat':
            await self.handle_chat(payload)
        elif message_type == 'reaction':
            await self.handle_reaction(payload)
        elif message_type == 'sticky_note':
            await self.handle_sticky_note(payload)
    
    async def handle_join(self, payload):
        self.participants = getattr(self, 'participants', {})
        self.participants[self.channel_name] = {
            'name': payload.get('name', 'Anonymous'),
            'phone': payload.get('phone', ''),
            'avatar': payload.get('avatar', ''),
            'role': payload.get('role', 'student'),
            'muted': False,
            'videoOn': True,
            'handRaised': False,
            'joinedAt': 'now'
        }
        
        await self.broadcast_presence_update()
    
    async def handle_stream_start(self, payload):
        self.is_live_active = True
        self.live_title = payload.get('liveTitle', 'Live Session')
        
        await self.broadcast_stream_update()
    
    async def handle_stream_stop(self, payload):
        self.is_live_active = False
        self.live_title = ''
        
        await self.broadcast_stream_update()
    
    async def handle_poll_start(self, payload):
        self.active_poll = {
            'question': payload.get('question'),
            'options': payload.get('options'),
            'correctIndex': payload.get('correctIndex'),
            'votes': [0] * len(payload.get('options', []))
        }
        
        await self.broadcast_poll_update()
    
    async def handle_poll_stop(self, payload):
        self.active_poll = None
        
        await self.broadcast_poll_update()
    
    async def handle_chat(self, payload):
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'chat_message',
                'payload': payload
            }
        )
    
    async def handle_reaction(self, payload):
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'reaction_message',
                'payload': payload
            }
        )
    
    async def handle_sticky_note(self, payload):
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'sticky_note_message',
                'payload': payload
            }
        )
    
    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            'type': 'chat',
            'payload': event['payload']
        }))
    
    async def reaction_message(self, event):
        await self.send(text_data=json.dumps({
            'type': 'reaction',
            'payload': event['payload']
        }))
    
    async def sticky_note_message(self, event):
        await self.send(text_data=json.dumps({
            'type': 'sticky_note',
            'payload': event['payload']
        }))
    
    async def broadcast_presence_update(self):
        participants = getattr(self, 'participants', {})
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'presence_update',
                'participants': list(participants.values())
            }
        )
    
    async def presence_update(self, event):
        await self.send(text_data=json.dumps({
            'type': 'presence:update',
            'payload': {
                'participants': event['participants']
            }
        }))
    
    async def broadcast_stream_update(self):
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'stream_update',
                'isLiveActive': getattr(self, 'is_live_active', False),
                'liveTitle': getattr(self, 'live_title', '')
            }
        )
    
    async def stream_update(self, event):
        await self.send(text_data=json.dumps({
            'type': 'stream:update',
            'payload': {
                'isLiveActive': event['isLiveActive'],
                'liveTitle': event['liveTitle']
            }
        }))
    
    async def broadcast_poll_update(self):
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'poll_update',
                'activePoll': getattr(self, 'active_poll', None)
            }
        )
    
    async def poll_update(self, event):
        await self.send(text_data=json.dumps({
            'type': 'poll:update',
            'payload': {
                'activePoll': event['activePoll']
            }
        }))
    
    async def send_initial_state(self):
        await self.send(text_data=json.dumps({
            'type': 'init',
            'payload': {
                'isLiveActive': getattr(self, 'is_live_active', False),
                'liveTitle': getattr(self, 'live_title', ''),
                'activePoll': getattr(self, 'active_poll', None),
                'participants': list(getattr(self, 'participants', {}).values())
            }
        }))
