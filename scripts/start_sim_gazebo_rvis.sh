#!/usr/bin/env bash
set -e

# ====== Config ======
TURTLEBOT3_MODEL=${TURTLEBOT3_MODEL:-waffle_pi}  # waffle_pi, burger, or any other valid model

PORT_UI=5173
PROJECT_DIR="$HOME/projects/turtlebot3-web-react-git/turtlebot3-web-react"

# Turn these on/off if you want
START_WEB_STACK=1   # rosbridge + web_video_server + UI
START_SLAM=1        # gmapping for /map
START_RVIZ=1        # RViz view
# ====================

source /opt/ros/noetic/setup.bash

# Force local master env (prevents multi-machine leftovers)
unset ROS_IP || true
unset ROS_HOSTNAME || true
export ROS_MASTER_URI="http://localhost:11311"
export TURTLEBOT3_MODEL="$TURTLEBOT3_MODEL"

echo "[sim] TurtleBot3 Model: $TURTLEBOT3_MODEL"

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

echo "[clean] Killing old sim/services..."
pkill -f "turtlebot3_world.launch" || true
pkill -f "turtlebot3_gazebo" || true
pkill -f "gzserver" || true
pkill -f "gzclient" || true
pkill -f "rviz" || true
pkill -f "slam_gmapping" || true
pkill -f "rosbridge_websocket" || true
pkill -f "web_video_server" || true
pkill -f "npx serve -s dist" || true

# Full ROS clean start (recommended for sim script)
pkill -f "roslaunch" || true
pkill -f "roscore" || true
pkill -f "rosmaster" || true
pkill -f "rosout" || true

sleep 1

echo "[start] roscore"
open_term "roscore" "source /opt/ros/noetic/setup.bash; unset ROS_IP ROS_HOSTNAME; export ROS_MASTER_URI=http://localhost:11311; roscore"
wait_port 11311 || { echo "[error] roscore did not open 11311"; exit 1; }
echo "[ok] roscore ready"

echo "[start] Gazebo world"
open_term "gazebo" "source /opt/ros/noetic/setup.bash; export TURTLEBOT3_MODEL=$TURTLEBOT3_MODEL; roslaunch turtlebot3_gazebo turtlebot3_world.launch"

# Optional SLAM (creates /map and map->odom TF if working)
if [ "$START_SLAM" -eq 1 ]; then
  echo "[start] SLAM (gmapping)"
  open_term "slam_gmapping" "source /opt/ros/noetic/setup.bash; rosrun gmapping slam_gmapping scan:=/scan"
fi

# Optional RViz (loads TB3 SLAM rviz config if available)
if [ "$START_RVIZ" -eq 1 ]; then
  echo "[start] RViz"
  open_term "rviz" "source /opt/ros/noetic/setup.bash; \
    if rospack find turtlebot3_slam >/dev/null 2>&1 && [ -f \$(rospack find turtlebot3_slam)/rviz/turtlebot3_slam.rviz ]; then \
      rosrun rviz rviz -d \$(rospack find turtlebot3_slam)/rviz/turtlebot3_slam.rviz; \
    else \
      rosrun rviz rviz; \
    fi"
fi

# Optional Web stack (so your React UI works during sim)
if [ "$START_WEB_STACK" -eq 1 ]; then
  echo "[start] rosbridge (9090)"
  open_term "rosbridge" "source /opt/ros/noetic/setup.bash; roslaunch rosbridge_server rosbridge_websocket.launch"
  wait_port 9090 || { echo "[error] rosbridge did not open 9090"; exit 1; }

  echo "[start] web_video_server (8080)"
  open_term "web_video_server" "source /opt/ros/noetic/setup.bash; rosrun web_video_server web_video_server"
  wait_port 8080 || echo "[warn] web_video_server did not open 8080 (camera panel may not work)"

  echo "[start] UI (5173)"
  open_term "ui" "cd '$PROJECT_DIR'; npx serve -s dist -l ${PORT_UI}"

  echo ""
  echo "[done] UI: http://localhost:${PORT_UI}"
  echo "[done] Camera direct test: http://localhost:8080/"
fi

echo ""
echo "[done] Simulation started."
echo "Tip: If /map not appearing, check /scan exists: rostopic echo -n 1 /scan"