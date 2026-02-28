export default function ConnectionStatus({ connected, statusMsg }) {
  return (
    <>
      <p>
        ROS Status:{" "}
        <strong style={{ color: connected ? "green" : "red" }}>
          {connected ? "Connected" : "Disconnected"}
        </strong>
      </p>
      <p style={{ opacity: 0.8 }}>{statusMsg}</p>
    </>
  );
}
