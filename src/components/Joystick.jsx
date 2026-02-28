import { useEffect, useMemo, useRef, useState } from "react";

export default function Joystick({
  connected,
  publish,          // function(linearX, angularZ)
  estop,            // strong stop
  maxLin = 0.20,    // m/s
  maxAng = 1.2,     // rad/s
  size = 220,       // px
}) {
  const baseButtonStyle = {
    background: "#fff",
    color: "#111",
    border: "1px solid #cbd5e1",
    borderRadius: 10,
  };
  const radius = size / 2;
  const knobRadius = 28;

  const padRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [knob, setKnob] = useState({ x: 0, y: 0 }); // relative to center

  const timerRef = useRef(null);

  // Keep latest command in a ref so the interval always publishes the latest values
  const cmdRef = useRef({ linear: 0, angular: 0 });

  // Convert knob position -> normalized [-1..1]
  const norm = useMemo(() => {
    const nx = knob.x / (radius - knobRadius);
    const ny = knob.y / (radius - knobRadius);
    return {
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    };
  }, [knob.x, knob.y, radius, knobRadius]);

  // Map to velocities:
  // Up (negative y) => forward linear
  // Left/right (x) => angular
  const cmd = useMemo(() => {
    const linear = (-norm.y) * maxLin;
    const angular = (-norm.x) * maxAng; // flip sign if direction feels wrong
    return { linear, angular };
  }, [norm.x, norm.y, maxLin, maxAng]);

  // Update cmdRef every render when cmd changes
  useEffect(() => {
    cmdRef.current = cmd;
  }, [cmd]);

  const setKnobFromClientXY = (clientX, clientY) => {
    const pad = padRef.current;
    if (!pad) return;

    const rect = pad.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    let dx = clientX - cx;
    let dy = clientY - cy;

    // limit to circle radius
    const maxR = radius - knobRadius;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > maxR) {
      const k = maxR / dist;
      dx *= k;
      dy *= k;
    }

    setKnob({ x: dx, y: dy });
  };

  const startLoop = () => {
    if (timerRef.current) clearInterval(timerRef.current);

    // Publish at 10Hz continuously while dragging
    timerRef.current = setInterval(() => {
      const { linear, angular } = cmdRef.current;
      publish(linear, angular);
    }, 100);

    // publish immediately too
    const { linear, angular } = cmdRef.current;
    publish(linear, angular);
  };

  const stopAll = () => {
    setDragging(false);
    setKnob({ x: 0, y: 0 });

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    estop();
  };

  const onPointerDown = (e) => {
    if (!connected) return;
    e.preventDefault();

    setDragging(true);
    padRef.current?.setPointerCapture?.(e.pointerId);

    setKnobFromClientXY(e.clientX, e.clientY);
    startLoop();
  };

  const onPointerMove = (e) => {
    if (!dragging) return;
    e.preventDefault();
    setKnobFromClientXY(e.clientX, e.clientY);
    // no need to publish here; the loop uses cmdRef continuously
  };

  const onPointerUp = (e) => {
    e.preventDefault();
    stopAll();
  };

  // Safety: stop if tab loses focus
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) stopAll();
    };
    window.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", stopAll);
    return () => {
      window.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", stopAll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected]);

  // If connection drops, stop publishing
  useEffect(() => {
    if (!connected) stopAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected]);

  return (
    <div style={{ padding: 16, border: "1px solid #333", borderRadius: 12 }}>
      <h2 style={{ marginTop: 0 }}>Joystick</h2>

      <div style={{ fontSize: 12, opacity: 0.85, marginBottom: 10 }}>
        Drag to move continuously. Release to stop.
      </div>

      <div
        ref={padRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          border: "2px solid #444",
          position: "relative",
          margin: "0 auto",
          touchAction: "none",
          userSelect: "none",
          background: "radial-gradient(circle at center, #1a1a1a 0%, #0f0f0f 70%)",
        }}
      >
        {/* crosshair */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 0,
            width: 1,
            height: "100%",
            background: "#2a2a2a",
            transform: "translateX(-0.5px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: 0,
            height: 1,
            width: "100%",
            background: "#2a2a2a",
            transform: "translateY(-0.5px)",
          }}
        />

        {/* knob */}
        <div
          style={{
            width: knobRadius * 2,
            height: knobRadius * 2,
            borderRadius: "50%",
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: `translate(${knob.x - knobRadius}px, ${knob.y - knobRadius}px)`,
            background: dragging ? "#d11a2a" : "#666",
            border: "2px solid #111",
            boxShadow: "0 6px 18px rgba(0,0,0,0.45)",
          }}
        />
      </div>

      <div style={{ marginTop: 12, fontSize: 12, opacity: 0.9 }}>
        <div>
          Linear: <strong>{cmd.linear.toFixed(2)}</strong> m/s
        </div>
        <div>
          Angular: <strong>{cmd.angular.toFixed(2)}</strong> rad/s
        </div>
      </div>

      <button
        onClick={stopAll}
        disabled={!connected}
        style={{
          ...baseButtonStyle,
          marginTop: 12,
          height: 44,
          padding: "0 14px",
        }}
      >
        Stop
      </button>
    </div>
  );
}

