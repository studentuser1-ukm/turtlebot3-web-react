import { useCallback, useEffect, useRef, useState } from "react";

export function useRos({ host = "localhost", port = "9090" } = {}) {
  const [connected, setConnected] = useState(false);
  const [statusMsg, setStatusMsg] = useState("Waiting for roslibjs...");
  const [ros, setRos] = useState(null);

  const rosRef = useRef(null);
  const wsUrlRef = useRef(`ws://${host}:${port}`);

  const cleanup = useCallback(() => {
    try {
      rosRef.current?.close();
    } catch {}
    rosRef.current = null;
    setRos(null);
    setConnected(false);
  }, []);

  const connect = useCallback(() => {
    if (!window.ROSLIB) {
      setStatusMsg("roslibjs not loaded yet");
      return;
    }

    const wsUrl = wsUrlRef.current;
    setStatusMsg(`Connecting to ROS at ${wsUrl} ...`);

    const localRos = new window.ROSLIB.Ros({ url: wsUrl });
    rosRef.current = localRos;
    setRos(localRos);

    localRos.on("connection", () => {
      setConnected(true);
      setStatusMsg("Connected to ROS");
    });

    localRos.on("error", (err) => {
      console.log("ROS error:", err);
      setConnected(false);
      setStatusMsg("ROS connection error (is rosbridge running?)");
    });

    localRos.on("close", () => {
      setConnected(false);
      setStatusMsg("Disconnected from ROS");
    });
  }, []);

  const reconnect = useCallback(() => {
    cleanup();
    // small delay helps if rosbridge just restarted
    setTimeout(() => connect(), 100);
  }, [cleanup, connect]);

  useEffect(() => {
    wsUrlRef.current = `ws://${host}:${port}`;

    // Wait for roslib if needed
    const tryConnect = () => {
      if (!window.ROSLIB) return false;
      connect();
      return true;
    };

    if (!tryConnect()) {
      const t = setInterval(() => {
        if (tryConnect()) clearInterval(t);
      }, 100);
      return () => clearInterval(t);
    }

    return () => cleanup();
  }, [host, port, connect, cleanup]);

  return { ros, connected, statusMsg, reconnect };
}

