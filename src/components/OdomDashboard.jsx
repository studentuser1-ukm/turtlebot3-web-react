import { useEffect, useRef, useState } from "react";

function quatToYaw(q) {
  const siny_cosp = 2 * (q.w * q.z + q.x * q.y);
  const cosy_cosp = 1 - 2 * (q.y * q.y + q.z * q.z);
  return Math.atan2(siny_cosp, cosy_cosp);
}

export default function OdomDashboard({ ros, connected }) {
  const [odom, setOdom] = useState({
    x: 0,
    y: 0,
    yaw: 0,
    vx: 0,
    wz: 0,
    lastMsAgo: null,
    hz: 0,
  });

  const lastOdomMsRef = useRef(0);
  const odomCountRef = useRef(0);
  const odomWindowStartMsRef = useRef(Date.now());

  useEffect(() => {
    if (!ros || !connected || !window.ROSLIB) return;

    const odomTopic = new window.ROSLIB.Topic({
      ros,
      name: "/odom",
      messageType: "nav_msgs/Odometry",
      throttle_rate: 100,
    });

    odomCountRef.current = 0;
    odomWindowStartMsRef.current = Date.now();

    odomTopic.subscribe((msg) => {
      const now = Date.now();
      lastOdomMsRef.current = now;

      odomCountRef.current += 1;
      const elapsed = (now - odomWindowStartMsRef.current) / 1000;
      let hz = odom.hz;
      if (elapsed >= 2.0) {
        hz = odomCountRef.current / elapsed;
        odomCountRef.current = 0;
        odomWindowStartMsRef.current = now;
      }

      const p = msg.pose.pose.position;
      const q = msg.pose.pose.orientation;
      const yaw = quatToYaw(q);

      const vx = msg.twist.twist.linear?.x ?? 0;
      const wz = msg.twist.twist.angular?.z ?? 0;

      setOdom((prev) => ({
        ...prev,
        x: p.x,
        y: p.y,
        yaw,
        vx,
        wz,
        hz,
        lastMsAgo: 0,
      }));
    });

    return () => {
      try {
        odomTopic.unsubscribe();
      } catch {}
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ros, connected]);

  useEffect(() => {
    const t = setInterval(() => {
      const last = lastOdomMsRef.current;
      if (!last) {
        setOdom((prev) => ({ ...prev, lastMsAgo: null }));
        return;
      }
      setOdom((prev) => ({ ...prev, lastMsAgo: Date.now() - last }));
    }, 200);
    return () => clearInterval(t);
  }, []);

  const yawDeg = (odom.yaw * 180) / Math.PI;
  const ageColor =
    odom.lastMsAgo == null
      ? "gray"
      : odom.lastMsAgo < 300
      ? "green"
      : odom.lastMsAgo < 1000
      ? "orange"
      : "red";

  return (
    <div style={{ padding: 16, border: "1px solid #333", borderRadius: 12 }}>
      <h2 style={{ marginTop: 0 }}>/odom Dashboard</h2>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div>
          <div style={{ opacity: 0.7, fontSize: 12 }}>Position X (m)</div>
          <div style={{ fontSize: 24, fontWeight: "bold" }}>{odom.x.toFixed(3)}</div>
        </div>

        <div>
          <div style={{ opacity: 0.7, fontSize: 12 }}>Position Y (m)</div>
          <div style={{ fontSize: 24, fontWeight: "bold" }}>{odom.y.toFixed(3)}</div>
        </div>

        <div>
          <div style={{ opacity: 0.7, fontSize: 12 }}>Yaw (deg)</div>
          <div style={{ fontSize: 24, fontWeight: "bold" }}>{yawDeg.toFixed(1)}</div>
        </div>

        <div>
          <div style={{ opacity: 0.7, fontSize: 12 }}>Odom Rate (Hz)</div>
          <div style={{ fontSize: 24, fontWeight: "bold" }}>{odom.hz.toFixed(1)}</div>
        </div>

        <div>
          <div style={{ opacity: 0.7, fontSize: 12 }}>Linear vx (m/s)</div>
          <div style={{ fontSize: 24, fontWeight: "bold" }}>{odom.vx.toFixed(3)}</div>
        </div>

        <div>
          <div style={{ opacity: 0.7, fontSize: 12 }}>Angular wz (rad/s)</div>
          <div style={{ fontSize: 24, fontWeight: "bold" }}>{odom.wz.toFixed(3)}</div>
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        <span style={{ opacity: 0.7 }}>Last /odom message:</span>{" "}
        <strong style={{ color: ageColor }}>
          {odom.lastMsAgo == null ? "no data" : `${odom.lastMsAgo} ms ago`}
        </strong>
      </div>

      <p style={{ marginTop: 12, fontSize: 12, opacity: 0.85 }}>
        If this stays “no data”, your robot/sim isn’t publishing <code>/odom</code> or you’re on the wrong ROS master.
      </p>
    </div>
  );
}
