import { useState } from "react";
import useSignaling from "./useSignaling";
import ZipLine from "./ZipLine";

// Use the room from /r/<room>, or make a new one
let room = window.location.pathname.split("/r/")[1];
if (!room) {
  room = "bee-" + Math.floor(100 + Math.random() * 900);
  window.history.replaceState(null, "", "/r/" + room);
}

export default function App() {
  const [file, setFile] = useState(null);
  const [copied, setCopied] = useState(false);
  const { status, log, progress, sendFile } = useSignaling(room);

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
  }

  return (
    <main>
      <header>
        <div>
          <h1>beeline 🐝</h1>
          <p>Direct browser-to-browser file transfer</p>
        </div>
        <div className="room">
          <span>{status}, room <b>{room}</b></span>
          <button onClick={copyLink}>{copied ? "Link copied" : "Copy room link"}</button>
        </div>
      </header>

      <ZipLine progress={progress} />

      <div className="cards">
        <section>
          <h2>Launch pad</h2>
          <label className="drop" onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); setFile(e.dataTransfer.files[0]); }}>
            <input type="file" onChange={(e) => setFile(e.target.files[0])} />
            <b>{file ? file.name : "Drop a file here or click to browse"}</b>
            <small>Files are not stored on the server</small>
          </label>
          <progress value={progress} max="100" />
          <button className="launch" disabled={!file} onClick={() => sendFile(file)}>
            Launch zip line ⚡
          </button>
        </section>

        <section>
          <h2>How it works</h2>
          <ol>
            <li><b>Handshake:</b> the server introduces you</li>
            <li><b>Direct link:</b> WebRTC connects the browsers</li>
            <li><b>Zip line:</b> the file streams across</li>
          </ol>
          <pre>{log.join("\n") || "Activity will show here."}</pre>
        </section>
      </div>
    </main>
  );
}
