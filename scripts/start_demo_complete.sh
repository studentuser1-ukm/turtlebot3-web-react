#!/usr/bin/env bash
# Start TurtleBot3 Web Demo Complete

echo "----------------------------------------"
echo "Starting TurtleBot3 Web Demo Complete..."
echo "----------------------------------------"

# Config
ROBOT_MODEL=waffle
ROS_DISTRO=noetic

# Get local IP address
HOST_IP=$(hostname -I | awk '{print $1}')

# Resolve script/project directories
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$SCRIPT_DIR/.."

#CLEANOLD (use exact matches when possible)
pkill -x roscore || true
pkill -f rosbridge_websocket || true
pkill -x web_video_server || true

open_terminal() {
	cmd="$1"
	for term in gnome-terminal xterm konsole xfce4-terminal mate-terminal lxterminal tilix alacritty; do
		if command -v "$term" >/dev/null 2>&1; then
			case $term in
				gnome-terminal|tilix)
					"$term" -- bash -c "$cmd; exec bash" &
					return 0
					;;
				konsole)
					"$term" -e bash -c "$cmd; exec bash" &
					return 0
					;;
				alacritty)
					"$term" -e "$cmd" &
					return 0
					;;
				xterm|xfce4-terminal|mate-terminal|lxterminal)
					"$term" -e "$cmd; bash" &
					return 0
					;;
			esac
		fi
	done
	return 1
}

run_visible() {
	name="$1"
	shift
	logfile="/tmp/turtlebot3_${name}.log"
	# Build command that sources ROS and exports model
	cmd="source /opt/ros/${ROS_DISTRO}/setup.bash; export TURTLEBOT3_MODEL=${ROBOT_MODEL}; $*"
	if open_terminal "$cmd"; then
		echo "Launched ${name} in new terminal (if available)"
	else
		( eval "$cmd" ) >"${logfile}" 2>&1 &
		echo "Launched ${name} in background, logging to ${logfile}"
	fi
}

# Launch core processes (prefer terminals for readability, fallback to background logs)
run_visible roscore roscore
sleep 5
run_visible gazebo roslaunch turtlebot3_gazebo turtlebot3_world.launch
sleep 5
run_visible slam roslaunch turtlebot3_slam turtlebot3_slam.launch slam_methods:=gmapping
sleep 5
run_visible rviz roslaunch turtlebot3_slam turtlebot3_slam_rviz.launch
sleep 5
run_visible camera roslaunch turtlebot3_gazebo turtlebot3_camera.launch
sleep 5
run_visible web_video_server rosrun web_video_server web_video_server
sleep 5
run_visible rosbridge roslaunch rosbridge_server rosbridge_websocket.launch
sleep 5

echo ""
# Start web UI via npx (build then serve `dist`)
if command -v npx >/dev/null 2>&1 && command -v npm >/dev/null 2>&1; then
	cd "$PROJECT_ROOT" || exit 1
	echo "Web UI root: $PROJECT_ROOT"
	if [ ! -d dist ]; then
		echo "Building production bundle..."
		npm run build || { echo "Build failed. See output above."; exit 1; }
	fi
	echo "Starting web UI with npx serve on port 3000..."
	npx serve -s dist -l 3000 >/tmp/turtlebot3_webui.log 2>&1 &
	echo "Web UI serving on port 3000 (logs: /tmp/turtlebot3_webui.log)"
else
	echo "npx or npm not found: skipping web UI server (run 'npm run dev' or install 'serve')"
fi

