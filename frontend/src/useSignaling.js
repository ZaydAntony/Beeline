import { useEffect, useRef, useState } from "react";

export default function useSignaling(room) {
  const channelRef = useRef(null);
  const [status, setStatus] = useState("Not connected");
  const [log, setLog] = useState([]);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const ws = new WebSocket(`ws://127.0.0.1:8000/ws/${room}/`);
    const pc = new RTCPeerConnection();

    // Adds a line to the activity box
    const addLog = (line) => setLog((old) => [...old, line]);

    // I found one of my addresses: send it to the other tab
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        ws.send(JSON.stringify({ type: "candidate", candidate: event.candidate }));
      }
    };

    // The direct link changed state
    pc.onconnectionstatechange = () => addLog("Link: " + pc.connectionState);

    // Tab 2: receive the pipe and listen on it
    pc.ondatachannel = (event) => {
      channelRef.current = event.channel;
      event.channel.binaryType = "arraybuffer";
      let details;
      let received = 0;
      let chunks = [];

      event.channel.onmessage = (e) => {
        // Text means the file's details
        if (typeof e.data === "string") {
          details = JSON.parse(e.data);
          received = 0;
          chunks = [];
          addLog("Receiving: " + details.name);
          return;
        }

        chunks.push(e.data);
        received += e.data.byteLength;
        setProgress(Math.round((received / details.size) * 100));

        if (received === details.size) {
          const blob = new Blob(chunks);
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = details.name;
          link.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          addLog("Downloaded: " + details.name);
        }
      }; // closes onmessage
    }; // closes ondatachannel

    ws.onopen = () => setStatus("Connected");
    ws.onclose = () => setStatus("Offline");

    ws.onmessage = async (event) => {
      const message = JSON.parse(event.data);

      // Tab 1: someone arrived, so create the pipe and send an offer
      if (message.type === "joined") {
        const channel = pc.createDataChannel("file");
        channelRef.current = channel;
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        ws.send(JSON.stringify(offer));
        addLog("Offer sent");
      }

      // Tab 2: record the offer and reply
      if (message.type === "offer") {
        await pc.setRemoteDescription(message);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        ws.send(JSON.stringify(answer));
        addLog("Answer sent");
      }

      // Tab 1: record the reply
      if (message.type === "answer") {
        await pc.setRemoteDescription(message);
        addLog("Answer received");
      }

      // Both tabs: record the other tab's address
      if (message.type === "candidate") {
        await pc.addIceCandidate(message.candidate);
      }
    }; // closes ws.onmessage

    return () => {
      pc.close();
      ws.close();
    };
  }, [room]);

  async function sendFile(file) {
    const channel = channelRef.current;

    if (file.size > 100 * 1024 * 1024) {
      setLog((old) => [...old, "File too big. The limit is 100 MB."]);
      return;
    }

    if (!channel || channel.readyState !== "open") {
      setLog((old) => [...old, "Not linked yet"]);
      return;
    }

    channel.send(JSON.stringify({ name: file.name, size: file.size }));

    const chunkSize = 16 * 1024; // 16 KB
    for (let start = 0; start < file.size; start += chunkSize) {
      const chunk = await file.slice(start, start + chunkSize).arrayBuffer();

      // Wait if too much is still queued to go out
      while (channel.bufferedAmount > 1000000) {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }

      channel.send(chunk);
      setProgress(Math.round(((start + chunk.byteLength) / file.size) * 100));
    }
    setLog((old) => [...old, "Sent: " + file.name]);
  }

  return { status, log, progress, sendFile };
}