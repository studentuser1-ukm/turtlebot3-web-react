import { useEffect, useRef } from "react";

export function useCmdVel({ ros, connected, topicName = "/cmd_vel" }) {
  const topicRef = useRef(null);

  useEffect(() => {
    if (!ros || !connected || !window.ROSLIB) {
      topicRef.current = null;
      return;
    }

    topicRef.current = new window.ROSLIB.Topic({
      ros,
      name: topicName,
      messageType: "geometry_msgs/Twist",
    });

    return () => {
      topicRef.current = null;
    };
  }, [ros, connected, topicName]);

  const publish = (linearX, angularZ) => {
    if (!topicRef.current || !window.ROSLIB) return;

    const twist = new window.ROSLIB.Message({
      linear: { x: linearX, y: 0, z: 0 },
      angular: { x: 0, y: 0, z: angularZ },
    });

    topicRef.current.publish(twist);
  };

  // E-STOP: publish zero multiple times (helps override other sources briefly)
  const estop = () => {
    publish(0, 0);
    setTimeout(() => publish(0, 0), 80);
    setTimeout(() => publish(0, 0), 160);
    setTimeout(() => publish(0, 0), 240);
  };

  return { publish, estop };
}
