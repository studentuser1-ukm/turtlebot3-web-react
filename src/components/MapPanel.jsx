import { useEffect, useMemo, useRef, useState } from "react";

function quatToYaw(q) {
  const siny_cosp = 2 * (q.w * q.z + q.x * q.y);
  const cosy_cosp = 1 - 2 * (q.y * q.y + q.z * q.z);
  return Math.atan2(siny_cosp, cosy_cosp);
}

export default function MapPanel({
  ros,
  connected,
  mapTopic = "/map",
  fixedFrame = "map",
  robotFrame = "base_footprint", // try base_link if needed
  scale = 1,
}) {
  const canvasRef = useRef(null);
  const panelHeight = 360;

  const [map, setMap] = useState(null); // {w,h,res,origin,off}
  const [pose, setPose] = useState(null); // {x,y,yaw}
  const [tfOk, setTfOk] = useState(false);

  // Subscribe to /map
  useEffect(() => {
    if (!ros || !connected || !window.ROSLIB) return;

    const topic = new window.ROSLIB.Topic({
      ros,
      name: mapTopic,
      messageType: "nav_msgs/OccupancyGrid",
      throttle_rate: 700,
    });

    topic.subscribe((msg) => {
      const w = msg.info.width;
      const h = msg.info.height;
      const res = msg.info.resolution;
      const origin = msg.info.origin;
      const data = msg.data;

      // Pre-render into offscreen canvas for fast redraw
      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;

      const ctx = off.getContext("2d", { willReadFrequently: true });
      const img = ctx.createImageData(w, h);

      for (let i = 0; i < data.length; i++) {
        const occ = data[i]; // -1 unknown, 0..100
        let v;
        if (occ === -1) v = 160;
        else v = 255 - Math.round((occ / 100) * 255);

        const idx = i * 4;
        img.data[idx + 0] = v;
        img.data[idx + 1] = v;
        img.data[idx + 2] = v;
        img.data[idx + 3] = 255;
      }

      ctx.putImageData(img, 0, 0);
      setMap({ w, h, res, origin, off });
    });

    return () => {
      try {
        topic.unsubscribe();
      } catch {}
    };
  }, [ros, connected, mapTopic]);

  // TF pose using TFClient (requires tf2_web_republisher running)
  useEffect(() => {
    if (!ros || !connected || !window.ROSLIB) return;

    const tfClient = new window.ROSLIB.TFClient({
      ros,
      fixedFrame,
      angularThres: 0.01,
      transThres: 0.01,
      rate: 10,
    });

    const cb = (tf) => {
      setTfOk(true);
      setPose({
        x: tf.translation.x,
        y: tf.translation.y,
        yaw: quatToYaw(tf.rotation),
      });
    };

    tfClient.subscribe(robotFrame, cb);

    // If TF never arrives, we’ll keep tfOk=false (UI hints)
    const t = setTimeout(() => setTfOk(false), 1500);

    return () => {
      clearTimeout(t);
      try {
        tfClient.unsubscribe(robotFrame, cb);
      } catch {}
      try {
        tfClient.dispose?.();
      } catch {}
    };
  }, [ros, connected, fixedFrame, robotFrame]);

  const draw = useMemo(() => {
    return () => {
      const canvas = canvasRef.current;
      if (!canvas || !map) return;

      const ctx = canvas.getContext("2d");
      const W = map.w * scale;
      const H = map.h * scale;

      canvas.width = W;
      canvas.height = H;

      ctx.clearRect(0, 0, W, H);

      // Draw map with Y flip so it appears upright
      ctx.save();
      ctx.scale(scale, scale);
      ctx.translate(0, map.h);
      ctx.scale(1, -1);
      ctx.drawImage(map.off, 0, 0);
      ctx.restore();

      // Draw robot arrow if pose exists
      if (pose) {
        const ox = map.origin.position.x;
        const oy = map.origin.position.y;

        // meters -> cells
        const px = (pose.x - ox) / map.res;
        const py = (pose.y - oy) / map.res;

        // canvas coordinates
        const cx = px * scale;
        const cy = (map.h - py) * scale;

        const r = 10 * scale;
        ctx.save();
        ctx.translate(cx, cy);
        // rotate opposite due to screen Y flip
        ctx.rotate(-pose.yaw);

        ctx.beginPath();
        ctx.moveTo(r, 0);
        ctx.lineTo(-r * 0.6, r * 0.6);
        ctx.lineTo(-r * 0.6, -r * 0.6);
        ctx.closePath();
        ctx.fillStyle = "#d11a2a";
        ctx.fill();
        ctx.strokeStyle = "#111";
        ctx.stroke();
        ctx.restore();
      }
    };
  }, [map, pose, scale]);

  useEffect(() => {
    draw();
  }, [draw]);

  return (
    <div style={{ padding: 16, border: "1px solid #333", borderRadius: 12 }}>
      <h2 style={{ marginTop: 0 }}>Map</h2>

      <div style={{ fontSize: 12, opacity: 0.85, marginBottom: 10 }}>
        Map: <code>{mapTopic}</code> • TF: <code>{fixedFrame} → {robotFrame}</code>
      </div>

      {connected && !map && (
        <p style={{ color: "orange" }}>
          Waiting for <code>{mapTopic}</code>… (start SLAM or map_server)
        </p>
      )}

      {connected && map && !pose && (
        <p style={{ color: "orange" }}>
          Map received, but robot pose not yet. If this stays, try <code>robotFrame="base_link"</code>{" "}
          or ensure <code>tf2_web_republisher</code> is running.
        </p>
      )}

      <canvas
        ref={canvasRef}
        style={{
          width: "100%",
          height: panelHeight,
          maxHeight: panelHeight,
          borderRadius: 12,
          border: "1px solid #222",
          background: "#0b0b0b",
        }}
      />

      {connected && map && (
        <div style={{ marginTop: 10, fontSize: 12, opacity: 0.85 }}>
          Pose:{" "}
          <strong style={{ color: pose ? "lightgreen" : "orange" }}>
            {pose ? "OK" : tfOk ? "Waiting…" : "No TF yet"}
          </strong>
        </div>
      )}
    </div>
  );
}