export default function TopBar({
  robotName = "TurtleBot3_Model",
  host,
  port,
  connected,
  user,
  userType,
  onLogout,
  onReconnect,
  onEstop,
}) {
  return (
    <div
      style={{
        position: "sticky",
        top: 0,
        zIndex: 999,
        background: "#111",
        color: "white",
        padding: "12px 16px",
        borderRadius: 12,
        border: "1px solid #333",
      }}
    >
      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontWeight: "bold", fontSize: 16 }}>{robotName}</div>
          <div style={{ fontSize: 12, opacity: 0.85 }}>
            ROSBridge: <code>{host}:{port}</code>{" "}
            <span
              style={{
                marginLeft: 10,
                fontWeight: "bold",
                color: connected ? "#5CFF7A" : "#FF6B6B",
              }}
            >
              {connected ? "CONNECTED" : "DISCONNECTED"}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button
            onClick={onReconnect}
            style={{
              height: 44,
              padding: "0 14px",
              borderRadius: 10,
              border: "1px solid #444",
              background: "#1f1f1f",
              color: "white",
              cursor: "pointer",
            }}
            title="Reconnect to rosbridge"
          >
            Reconnect
          </button>

          <button
            onClick={onEstop}
            style={{
              height: 44,
              padding: "0 18px",
              borderRadius: 10,
              border: "1px solid #7a1c1c",
              background: "#d11a2a",
              color: "white",
              fontWeight: "bold",
              cursor: "pointer",
            }}
            title="Emergency stop: publish /cmd_vel = 0"
          >
            E-STOP
          </button>

          {(user || userType) && (
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5Z"
                />
              </svg>
              <div style={{ fontSize: 12, opacity: 0.9, textAlign: "right" }}>
                {user && (
                  <div>
                    User: <strong>{user}</strong>
                  </div>
                )}
                {userType && (
                  <div>
                    Type: <strong>{userType}</strong>
                  </div>
                )}
              </div>
            </div>
          )}

          {onLogout && (
            <button
              onClick={onLogout}
              style={{
                height: 44,
                padding: "0 14px",
                borderRadius: 10,
                border: "1px solid #444",
                background: "#1f1f1f",
                color: "white",
                cursor: "pointer",
              }}
              title="Logout"
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
