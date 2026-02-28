#!/usr/bin/env bash
set -e

PORT_UI=5173
PROJECT_DIR="$HOME/projects/turtlebot3-web-react-git/turtlebot3-web-react"

source /opt/ros/noetic/setup.bash

# Force local master env (avoids weird multi-machine leftovers)
unset ROS_IP || true
unset ROS_HOSTNAME || true
export ROS_MASTER_URI="http://localhost:11311"

echo "[clean] Killing ROS + our services (demo clean start)..."
pkill -f "roslaunch" || true
pkill -f "roscore" || true
pkill -f "rosmaster" || true
pkill -f "rosout" || true
pkill -f "rosbridge_websocket" || true
pkill -f "web_video_server" || true
pkill -f "npx serve -s dist" || true

sleep 1

open_term () {
  local title="$1"
  local cmd="$2"
  gnome-terminal --title="$title" -- bash -lc "$cmd; echo; echo '[exit] press Enter to close...'; read"
}

wait_port () {
  local port="$1"
  for i in {1..80}; do
    ss -lnt | awk '{print $4}' | grep -q ":${port}$" && return 0
    sleep 0.25
  done
  return 1
}

echo "[start] roscore"
open_term "roscore" "source /opt/ros/noetic/setup.bash; unset ROS_IP ROS_HOSTNAME; export ROS_MASTER_URI=http://localhost:11311; roscore"
wait_port 11311 || { echo "[error] roscore did not open 11311"; exit 1; }
echo "[ok] roscore ready"

echo "[start] rosbridge (9090)"
open_term "rosbridge" "source /opt/ros/noetic/setup.bash; unset ROS_IP ROS_HOSTNAME; export ROS_MASTER_URI=http://localhost:11311; roslaunch rosbridge_server rosbridge_websocket.launch"
wait_port 9090 || { echo "[error] rosbridge did not open 9090"; exit 1; }
echo "[ok] rosbridge ready"

echo "[start] web_video_server (8080)"
open_term "web_video_server" "source /opt/ros/noetic/setup.bash; unset ROS_IP ROS_HOSTNAME; export ROS_MASTER_URI=http://localhost:11311; rosrun web_video_server web_video_server"
wait_port 8080 || { echo "[warn] web_video_server did not open 8080 (camera may be off)"; }

echo "[start] UI (5173) via npx serve"
open_term "ui" "cd '$PROJECT_DIR'; npx serve -s dist -l ${PORT_UI}"
# UI port might take a moment; no hard-fail.

echo ""
echo "[done] UI: http://localhost:${PORT_UI}"
echo "[done] From other PC: http://<LAPTOP_IP>:${PORT_UI}"