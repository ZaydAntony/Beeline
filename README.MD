#  Beeline - A Fun peer-to-peer file transfer --weekend project

![alt text](image.png)

Send a file straight from one browser to another. The server introduces
the two browsers, and the file never passes through it.

## How it works

Think of a phone call. The server is the friend who introduces you,
then stays out of the conversation.

| Step | What happens |
|---|---|
| 1. Join | Both browsers connect to the same room over WebSockets |
| 2. Offer and answer | They agree on how to talk |
| 3. ICE candidates | They swap possible addresses |
| 4. Data channel | A direct WebRTC pipe opens |
| 5. Zip line | The file crosses in 16 KB chunks |

```
Browser A ── setup notes ── Django ── setup notes ── Browser B
Browser A ═══════════════ your file ═══════════════ Browser B
```

## Built with

- Django, Channels and Daphne (signaling)
- React and Vite (frontend)
- WebRTC data channels (transfer)

## Run it

Terminal 1, from the project folder:

```bash
pipenv install
pipenv run python manage.py runserver
```

Terminal 2:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173, copy the room link into a second tab,
pick a file in the first tab and launch.

## Limits

- **File size:** 80 MB per file
- **People:** two per room
- **Files:** send one at a time, and wait for it to finish
- **Network:** currently for two tabs on one computer
- **Connection:** keep both tabs open until the transfer ends

## What I learned

- Working with Websockets and ASGI Apps in django
- Signaling and file transfer are separate paths
- `bufferedAmount` stops the sender flooding the pipe

## Next

- [ ] Work across devices (configurable server address, STUN, TURN, HTTPS)
- [ ] Stream large files to disk
- [ ] Redis channel layer for deployment