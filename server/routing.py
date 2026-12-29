from django.urls import path
from .consumers import SignalConsumer

websocket_urlpatterns = [
    path("ws/<str:room>/", SignalConsumer.as_asgi())
]