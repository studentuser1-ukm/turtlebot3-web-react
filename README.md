\# TurtleBot3 Web Control Panel

React + Vite frontend for TurtleBot3 teleoperation and monitoring.

\## Features
- ROSBridge connection status
- Camera stream (web_video_server)
- Map display (/map) + TF pose
- Joystick + Deadman control
- /odom dashboard
- Simple frontend login

\## Requirements
- ROS 1 (Noetic/Melodic)
- rosbridge_server
- web_video_server
- tf2_web_republisher (for TF in browser)

\## Environment variables
Set these in .env or .env.production:
- VITE_ROSBRIDGE_HOST (default: current hostname)
- VITE_ROSBRIDGE_PORT (default: 9090)
- VITE_VIDEO_HOST (default: current hostname)
- VITE_VIDEO_PORT (default: 8080)
- VITE_IMAGE_TOPIC (example: /camera/rgb/image_raw)

\## Local development
1) Install dependencies
2) Run dev server on your network

Commands:
- npm install
- npm run dev -- --host

Open from another PC: http://<this-pc-ip>:5173

\## Build + serve
- npm run build
- npx serve -s dist or npx serve -s dist -l 0.0.0.0:5173

\## ROS launch (example)
1) Start roscore
2) Start Gazebo + robot
3) Start SLAM (publishes /map)
4) Start web video server
5) Start rosbridge
6) Start tf2_web_republisher

Example commands:
- roscore
- export TURTLEBOT3_MODEL=burger
- roslaunch turtlebot3_gazebo turtlebot3_world.launch
- roslaunch turtlebot3_slam turtlebot3_slam.launch slam_methods:=gmapping
- rosrun web_video_server web_video_server
- roslaunch rosbridge_server rosbridge_websocket.launch
- rosrun tf2_web_republisher tf2_web_republisher

\### Troubleshooting
- Map shows “No TF yet”: ensure tf2_web_republisher is running, and check frames (base_footprint vs base_link).
- /odom not updating: verify /odom is published and ROSBridge connects to the correct ROS master.
- Camera not showing: verify web_video_server and set VITE_IMAGE_TOPIC to the correct topic.
