#!/usr/bin/env bash
# Kill common ROS and demo processes (safe, best-effort)
set -u

echo "Stopping ROS/demo processes..."

# Exact process names where available
pkill -x roscore    || true
pkill -x rosmaster  || true
pkill -x rosout     || true
pkill -x roslaunch  || true
pkill -x rosrun     || true
pkill -x gazebo     || true
pkill -x rviz       || true

# Pattern matches for daemons and npm/npx servers
pkill -f "rosbridge_websocket"   || true
pkill -f "web_video_server"      || true
pkill -f "tf2_web_republisher"   || true
pkill -f "npx serve"             || true
pkill -f "npm run dev"           || true

# Free common ports used by ros/web UI (best-effort)
fuser -k 11311/tcp >/dev/null 2>&1 || true   # ROS master
fuser -k 3000/tcp  >/dev/null 2>&1 || true   # web UI
fuser -k 9090/tcp  >/dev/null 2>&1 || true   # rosbridge/web_video_server

echo "Done."