import TopBar from "../components/TopBar";
import DeadmanControl from "../components/DeadmanControl";
import OdomDashboard from "../components/OdomDashboard";
import ConnectionStatus from "../components/ConnectionStatus";
import Joystick from "../components/Joystick";
import CameraPanel from "../components/CameraPanel";
import MapPanel from "../components/MapPanel";
import RobotModels from "../components/RobotModels";
import { useRos } from "../hooks/useRos";
import { useCmdVel } from "../hooks/useCmdVel";
import { useAuth } from "../auth/AuthContext";

const DEFAULT_HOST =
    (typeof window !== "undefined" && window.location?.hostname) || "localhost";

const ROSBRIDGE_HOST = import.meta.env.VITE_ROSBRIDGE_HOST || DEFAULT_HOST;
const ROSBRIDGE_PORT = import.meta.env.VITE_ROSBRIDGE_PORT || "9090";

export default function Dashboard() {
    const { logout, user, users, removeUser, resetUsers } = useAuth();

    const { ros, connected, statusMsg, reconnect } = useRos({
        host: ROSBRIDGE_HOST,
        port: ROSBRIDGE_PORT,
    });

    const { publish, estop } = useCmdVel({ ros, connected });

    return (
        <div className="dashboard-root">
            {/* Top Bar */}
            <TopBar
                robotName="TurtleBot3 Model"
                host={ROSBRIDGE_HOST}
                port={ROSBRIDGE_PORT}
                connected={connected}
                user={user?.username}
                userType={user?.role}
                onLogout={logout}
                onReconnect={reconnect}
                onEstop={estop}
            />

            {/* Main Content */}
            <div className="dashboard-grid">
                {/* Camera */}
                <div className="panel" style={{gridArea: "camera"}}>
                    <CameraPanel />
                </div>

                {/* Map */}
                <div className="panel" style={{gridArea: "map"}}>
                    <MapPanel
                        ros={ros}
                        connected={connected}
                        mapTopic="/map"
                        fixedFrame="map"
                        robotFrame="base_footprint"
                    />
                </div>

                {/* Controls */}
                <div className="panel" style={{ gridArea: "controls" }}>
                    <div className="controls-row">
                        <Joystick connected={connected} publish={publish} estop={estop} />
                        <DeadmanControl connected={connected} publish={publish} estop={estop} />
                    </div>
                </div>

                {/* Odometry + Status */}
                <div className="panel" style={{ gridArea: "status" }}>
                    <ConnectionStatus connected={connected} statusMsg={statusMsg} />
                    <OdomDashboard ros={ros} connected={connected} />

                </div>
            </div>

            <RobotModels />

            {/* Users management (admin only) */}
            {user?.role === "admin" && (
                <div className="panel" style={{ marginTop: 12 }}>
                    <h3 style={{ margin: "0 0 12px" }}>User Accounts</h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {users.map((u) => (
                            <div key={u.username} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", border: "1px solid #eee", borderRadius: 8 }}>
                                <div>
                                    <div style={{ fontWeight: "bold" }}>{u.username}</div>
                                    <div style={{ fontSize: 12, opacity: 0.8 }}>{u.role}</div>
                                </div>
                                <div style={{ display: "flex", gap: 8 }}>
                                    <button
                                        onClick={() => removeUser(u.username)}
                                        style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #c00", background: "#fff", color: "#c00", cursor: "pointer" }}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}

                        <div style={{ display: "flex", gap: 8 }}>
                            <button onClick={() => resetUsers()} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #444", background: "#111", color: "white", cursor: "pointer" }}>Reset Defaults</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
