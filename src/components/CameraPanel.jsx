import { useEffect, useMemo, useRef, useState } from "react";

const DEFAULT_HOST =
  (typeof window !== "undefined" && window.location?.hostname) || "localhost";
const VIDEO_HOST = import.meta.env.VITE_VIDEO_HOST || DEFAULT_HOST;
const VIDEO_PORT = import.meta.env.VITE_VIDEO_PORT || "8080";
const IMAGE_TOPIC = import.meta.env.VITE_IMAGE_TOPIC || "/camera/image";

export default function CameraPanel() {
  const boxRef = useRef(null);

  const [paused, setPaused] = useState(false);
  const [err, setErr] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [isFs, setIsFs] = useState(false);

  const streamUrl = useMemo(() => {
    const bust = Date.now();
    // IMPORTANT: do NOT encode the topic for web_video_server
    return `http://${VIDEO_HOST}:${VIDEO_PORT}/stream?topic=${IMAGE_TOPIC}&type=mjpeg&_=${bust}&k=${reloadKey}`;
  }, [reloadKey]);

  const imgSrc = paused ? "" : streamUrl;

  const reload = () => {
    setErr(false);
    setReloadKey((k) => k + 1);
  };

  const toggleFullscreen = async () => {
    try {
      const el = boxRef.current;
      if (!el) return;

      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch (e) {
      console.log("Fullscreen error:", e);
    }
  };

  // Track fullscreen state so we can change styles
  useEffect(() => {
    const onFs = () => {
      const el = boxRef.current;
      setIsFs(!!document.fullscreenElement && document.fullscreenElement === el);
    };
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  return (
    <div style={{ padding: 16, border: "1px solid #333", borderRadius: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h2 style={{ marginTop: 0, marginBottom: 6 }}>Camera</h2>
          <div style={{ fontSize: 12, opacity: 0.8 }}>
            Source: <code>http://{VIDEO_HOST}:{VIDEO_PORT}</code> • Topic: <code>{IMAGE_TOPIC}</code>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button
            onClick={() => setPaused((p) => !p)}
            style={{
              height: 40,
              padding: "0 12px",
              borderRadius: 10,
              background: "#fff",
              color: "#111",
              border: "1px solid #cbd5e1",
            }}
          >
            {paused ? "Resume" : "Pause"}
          </button>

          <button
            onClick={reload}
            style={{
              height: 40,
              padding: "0 12px",
              borderRadius: 10,
              background: "#fff",
              color: "#111",
              border: "1px solid #cbd5e1",
            }}
            title="Reload stream"
          >
            Reload
          </button>

          <button
            onClick={toggleFullscreen}
            style={{
              height: 40,
              padding: "0 12px",
              borderRadius: 10,
              background: "#fff",
              color: "#111",
              border: "1px solid #cbd5e1",
            }}
            title="Fullscreen"
          >
            {isFs ? "Exit Fullscreen" : "Fullscreen"}
          </button>
        </div>
      </div>

      <div style={{ marginTop: 10, fontSize: 12, opacity: 0.85 }}>
        Status:{" "}
        <strong style={{ color: err ? "orange" : paused ? "#aaa" : "lightgreen" }}>
          {err ? "Error" : paused ? "Paused" : "Running"}
        </strong>
      </div>

      <div
        ref={boxRef}
        style={{
          marginTop: 12,
          borderRadius: isFs ? 0 : 12,
          border: isFs ? "none" : "1px solid #222",
          background: "#0b0b0b",
          overflow: "hidden",
          position: "relative",

          // ✅ This is the key: in fullscreen, fill the screen
          width: isFs ? "100vw" : "100%",
          height: isFs ? "100vh" : 360,
        }}
      >
        {paused ? (
          <div
            style={{
              height: "100%",
              display: "grid",
              placeItems: "center",
              color: "#bbb",
              fontSize: 14,
            }}
          >
            Stream paused
          </div>
        ) : (
          <img
            key={reloadKey}
            src={imgSrc}
            alt="Robot camera"
            style={{
              width: "100%",
              height: "100%", // ✅ fill container in fullscreen
              objectFit: "contain",
              display: "block",
            }}
            onError={() => setErr(true)}
            onLoad={() => setErr(false)}
          />
        )}

        <div
          style={{
            position: "absolute",
            right: 10,
            bottom: 8,
            fontSize: 11,
            padding: "4px 8px",
            borderRadius: 999,
            background: "rgba(0,0,0,0.45)",
            color: "#ddd",
            userSelect: "none",
          }}
        >
          Tip: ESC to exit fullscreen
        </div>
      </div>

      {err && (
        <div style={{ marginTop: 12 }}>
          <p style={{ color: "orange", margin: "6px 0" }}>
            Stream failed. Click <strong>Reload</strong>.
          </p>
          <div style={{ fontSize: 12, opacity: 0.9 }}>
            Test directly:{" "}
            <code>
              http://{VIDEO_HOST}:{VIDEO_PORT}/stream?topic={IMAGE_TOPIC}&amp;type=mjpeg
            </code>
          </div>
        </div>
      )}
    </div>
  );
}