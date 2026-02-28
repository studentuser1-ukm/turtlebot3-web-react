#!/usr/bin/env bash
# Start TurtleBot3 Web Demo

echo "----------------------------------------"
echo "......Starting TurtleBot3 Web Demo......"
echo "----------------------------------------"

# Config
ROBOT_MODEL=waffle_pi
ROS_DISTRO=noetic

# Get local IP address (first returned)
HOST_IP=$(hostname -I | awk '{print $1}')

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$SCRIPT_DIR/.."

# Clean old processes
pkill -f "roscore" || true
pkill -f "rosmaster" || true
pkill -f "rosout" || true
pkill -f "rosbridge_websocket" || true
pkill -f "web_video_server" || true
pkill -f "npx serve -s dist" || true
pkill -f "gazebo" || true
pkill -f "rviz" || true
pkill -f "npm run dev" || true
pkill -f "npx serve" || true
pkill -f "tf2_web_republisher" || true
sleep 2

echo "Using ROS distro: $ROS_DISTRO, model: $ROBOT_MODEL, host IP: $HOST_IP"

export TURTLEBOT3_MODEL=${ROBOT_MODEL}

# Each step below is a simple command launched in a new terminal window.

echo "Launching roscore in new terminal..."
gnome-terminal -- bash -c "export TURTLEBOT3_MODEL=${ROBOT_MODEL}; roscore; exec bash" 
echo "roscore launched in new terminal"
sleep 5

echo "Launching Gazebo world in new terminal..."
gnome-terminal -- bash -c "export TURTLEBOT3_MODEL=${ROBOT_MODEL}; roslaunch turtlebot3_gazebo turtlebot3_world.launch; exec bash"
echo "Gazebo launched in new terminal"
sleep 5

echo "Launching SLAM (gmapping) in new terminal..."
gnome-terminal -- bash -c "export TURTLEBOT3_MODEL=${ROBOT_MODEL}; roslaunch turtlebot3_slam turtlebot3_slam.launch slam_methods:=gmapping; exec bash"
echo "SLAM launched in new terminal"
sleep 5

echo "Launching RViz for SLAM in new terminal..."
gnome-terminal -- bash -c "export TURTLEBOT3_MODEL=${ROBOT_MODEL}; roslaunch turtlebot3_slam turtlebot3_slam_rviz.launch; exec bash"
echo "RViz launched in new terminal"
sleep 5

#echo "Launching camera (Gazebo camera plugin) in new terminal..."
#nome-terminal -- bash -c "export TURTLEBOT3_MODEL=${ROBOT_MODEL}; roslaunch turtlebot3_gazebo turtlebot3_camera.launch; exec bash"
#echo "Camera launched in new terminal"
#sleep 5

echo "Starting web_video_server in new terminal..."
gnome-terminal -- bash -c "rosrun web_video_server web_video_server; exec bash"
echo "web_video_server started in new terminal"
sleep 5

echo "Starting rosbridge websocket in new terminal..."
gnome-terminal -- bash -c "roslaunch rosbridge_server rosbridge_websocket.launch; exec bash"
echo "rosbridge launched in new terminal"
sleep 5

echo "Starting tf2_web_republisher in new terminal..."
gnome-terminal -- bash -c "rosrun tf2_web_republisher tf2_web_republisher; exec bash"
echo "tf2_web_republisher started in new terminal"
sleep 2

echo ""
cd "$PROJECT_ROOT" || exit 1
echo "Web UI root: $PROJECT_ROOT"
echo "Starting web UI with npx serve bound to $HOST_IP:3000..."
# free port 3000 if held by previous serve/dev server
fuser -k 3000/tcp >/dev/null 2>&1 || true
npx serve -s dist -l tcp://$HOST_IP:3000 &
echo "Web UI serving on $HOST_IP:3000"

echo "All start commands issued. Check opened terminals for process output."
