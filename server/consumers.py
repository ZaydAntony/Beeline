from channels.generic.websocket import AsyncWebsocketConsumer

class SignalConsumer(AsyncWebsocketConsumer):
    rooms = {}
    async def connect(self): # step one joining the room 
        self.room = self.scope['url_route']['kwargs']['room']
        self.joined = False
        count = self.rooms.get(self.room,0)

        if count >= 2:
            await self.close()
            return

        self.rooms[self.room] = count + 1
        self.joined = True
        await self.channel_layer.group_add(self.room, self.channel_name)
        await self.accept()
        await self.channel_layer.group_send(self.room,{
            "type": "deliver", "text": '{"type": "joined"}',"sender": self.channel_name
        })

        
    async def receive(self, text_data): # runs when browser sends something
        await self.channel_layer.group_send(self.room,{
            "type": "deliver", "text": text_data, "sender": self.channel_name
        },)

    async def deliver(self, event): # delivering the note to everyone in the room apart from the sender to prevent the echo
        if event["sender"] != self.channel_name:
            await self.send(text_data=event["text"])

    async def disconnect(self, code):
        if not self.joined:
            return
        self.rooms[self.room] -= 1
        await self.channel_layer.group_discard(self.room, self.channel_name)




