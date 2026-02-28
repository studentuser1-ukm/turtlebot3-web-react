import { useEffect, useRef, useState } from "react";

export default function DeadmanControl({ connected, publish, estop }) {
  const [lin, setLin] = useState(0.12);
  const [ang, setAng] = useState(0.8);

  const baseButtonStyle = {
    background: "#fff",
    color: "#111",
    border: "1px solid #cbd5e1",
    borderRadius: 10,
  };

  const intervalRef = useRef(null);
  const lastPublishMsRef = useRef(0);

  const send = (linearX, angularZ) => {
    publish(linearX, angularZ);
    lastPublishMsRef.current = Date.now();
  };

  const stop = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    estop(); // strong stop
  };

  const startHold = (linearX, angularZ) => {
    if (!connected) return;

    if (intervalRef.current) clearInterval(intervalRef.current);

    send(linearX, angularZ);
    intervalRef.current = setInterval(() => send(linearX, angularZ), 100); // 10 Hz
  };

  // Watchdog auto-stop if publishing stalls
  useEffect(() => {
    const watchdog = setInterval(() => {
      const last = lastPublishMsRef.current;
      const now = Date.now();
      if (last !== 0 && now - last > 400) {
        if (intervalRef.current) stop();
        lastPublishMsRef.current = 0;
      }
    }, 200);

    return () => clearInterval(watchdog);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected]);

  // Stop if tab loses focus
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) stop();
    };
    window.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", stop);
    return () => {
      window.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", stop);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected]);

  const holdHandlers = (linearX, angularZ) => ({
    onMouseDown: () => startHold(linearX, angularZ),
    onMouseUp: stop,
    onMouseLeave: stop,
    onTouchStart: (e) => {
      e.preventDefault();
      startHold(linearX, angularZ);
    },
    onTouchEnd: stop,
    onTouchCancel: stop,
  });

  return (
    <div style={{ padding: 16, border: "1px solid #333", borderRadius: 12 }}>
      <h2 style={{ marginTop: 0 }}>Deadman Control (hold to move)</h2>

      <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
        <button
          {...holdHandlers(lin, 0)}
          disabled={!connected}
          style={{ ...baseButtonStyle, width: 200, height: 52 }}
        >
          Forward (hold)
        </button>

        <div style={{ display: "flex", gap: 10 }}>
          <button
            {...holdHandlers(0, ang)}
            disabled={!connected}
            style={{ ...baseButtonStyle, width: 120, height: 52 }}
          >
            Left
          </button>

          <button
            onClick={stop}
            disabled={!connected}
            style={{ ...baseButtonStyle, width: 120, height: 52, fontWeight: "bold" }}
          >
            STOP
          </button>

          <button
            {...holdHandlers(0, -ang)}
            disabled={!connected}
            style={{ ...baseButtonStyle, width: 120, height: 52 }}
          >
            Right
          </button>
        </div>

        <button
          {...holdHandlers(-lin, 0)}
          disabled={!connected}
          style={{ ...baseButtonStyle, width: 200, height: 52 }}
        >
          Backward (hold)
        </button>
      </div>

      <h3 style={{ marginTop: 18 }}>Speed</h3>
      <div style={{ marginBottom: 14 }}>
        <label>
          Linear: <strong>{lin.toFixed(2)}</strong> m/s
        </label>
        <input
          type="range"
          min="0.03"
          max="0.25"
          step="0.01"
          value={lin}
          onChange={(e) => setLin(parseFloat(e.target.value))}
          style={{ width: "100%" }}
          disabled={!connected}
        />
      </div>

      <div>
        <label>
          Angular: <strong>{ang.toFixed(2)}</strong> rad/s
        </label>
        <input
          type="range"
          min="0.2"
          max="1.8"
          step="0.05"
          value={ang}
          onChange={(e) => setAng(parseFloat(e.target.value))}
          style={{ width: "100%" }}
          disabled={!connected}
        />
      </div>

      <p style={{ marginTop: 12, fontSize: 12, opacity: 0.85 }}>
        Release stops immediately. Auto-stops if commands stall &gt; 400ms.
      </p>
    </div>
  );
}

