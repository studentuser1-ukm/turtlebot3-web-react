import { useState } from "react";
import { useAuth } from "../auth/AuthContext";

const styles = {
    page: {
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        
        background: "#0f172a url('/login-bg.jpg') center/cover no-repeat fixed",
        color: "#0f172a",
    },
    card: {
        width: 320,
        padding: 24,
        borderRadius: 12,
        background: "#ffffff",
        boxShadow: "0 12px 30px rgba(0,0,0,.25)",
    },
    input: {
        width: "100%",
        marginBottom: 10,
        padding: 10,
        borderRadius: 8,
        border: "1px solid #cbd5e1",
    },
    passwordWrap: { position: "relative", marginBottom: 10 },
    passwordInput: {
        width: "100%",
        padding: "10px 38px 10px 10px",
        borderRadius: 8,
        border: "1px solid #cbd5e1",
    },
    textarea: {
        width: "100%",
        marginBottom: 10,
        padding: 10,
        borderRadius: 8,
        border: "1px solid #cbd5e1",
        resize: "vertical",
    },
    toggle: {
        position: "absolute",
        right: 8,
        top: "50%",
        transform: "translateY(-50%)",
        width: 28,
        height: 28,
        padding: 0,
        borderRadius: 6,
        border: "1px solid #cbd5e1",
        background: "#f8fafc",
        color: "#0f172a",
        cursor: "pointer",
    },
    error: { color: "salmon" },
    submit: {
        width: "100%",
        padding: 10,
        background: "#2563eb",
        color: "white",
        border: "none",
        borderRadius: 8,
        fontWeight: "bold",
    },
};

export default function LoginPage() {
    const { login, register } = useAuth();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [mode, setMode] = useState("login");

    const handleSubmit = (e) => {
        e.preventDefault();
        setError("");
            const uname = username.trim();

            if (mode === "register") {
                const result = register(uname, password);
                if (!result.ok) {
                    setError(result.message || "Registration failed");
                    return;
                }
            }

            const ok = login(uname, password);
            if (!ok) setError("Invalid username or password");
    };

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <div style={{ marginBottom: 16, textAlign: "center" }}>
                    <h2 style={{ margin: 0, marginBottom: 6 }}>Ros Web</h2>
                    <div style={{ display: "flex", justifyContent: "center", gap: 6, color: "#0f172a" }} aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="18" height="18">
                            <path fill="currentColor" d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5Z" />
                        </svg>
                        <svg viewBox="0 0 24 24" width="18" height="18">
                            <path fill="currentColor" d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5Z" />
                        </svg>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                        <button
                            type="button"
                            onClick={() => setMode("login")}
                            style={{
                                ...styles.submit,
                                background: mode === "login" ? "#2563eb" : "#94a3b8",
                            }}
                        >
                            Login
                        </button>
                        <button
                            type="button"
                            onClick={() => setMode("register")}
                            style={{
                                ...styles.submit,
                                background: mode === "register" ? "#2563eb" : "#94a3b8",
                            }}
                        >
                            Register
                        </button>
                    </div>

                    <h2 style={{ marginBottom: 24, textAlign: "center" }}>
                        {mode === "login" ? "Login" : "Register"}
                    </h2>

                    <input
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        style={styles.input}
                    />

                    <div style={styles.passwordWrap}>
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={styles.passwordInput}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            style={styles.toggle}
                            title={showPassword ? "Hide" : "Show"}
                        >
                            {showPassword ? (
                                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                                    <path
                                        fill="currentColor"
                                        d="M2.1 3.51 3.51 2.1 21.9 20.49 20.49 21.9l-3.07-3.07A11.2 11.2 0 0 1 12 20C6 20 2 12 2 12a21.7 21.7 0 0 1 5.2-6.9L2.1 3.51Zm10.8 10.8-2.1-2.1a2 2 0 0 0 2.1 2.1Zm-4.5-4.5L6.2 7.6A19 19 0 0 0 4 12s3.2 6 8 6c1.5 0 2.9-.4 4.1-1l-2-2a4 4 0 0 1-5.7-5.7Zm9.6 6.9-1.7-1.7A4 4 0 0 0 9.9 7.6L8.1 5.8A6 6 0 0 1 12 6c6 0 10 6 10 6a21.5 21.5 0 0 1-4 4.7Z"
                                    />
                                </svg>
                            ) : (
                                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                                    <path
                                        fill="currentColor"
                                        d="M12 5c6 0 10 7 10 7s-4 7-10 7S2 12 2 12s4-7 10-7Zm0 3.5A3.5 3.5 0 1 0 15.5 12 3.5 3.5 0 0 0 12 8.5Zm0 2A1.5 1.5 0 1 1 10.5 12 1.5 1.5 0 0 1 12 10.5Z"
                                    />
                                </svg>
                            )}
                        </button>
                    </div>


                    {error && <p style={styles.error}>{error}</p>}

                    <button style={styles.submit}>
                        {mode === "login" ? "Login" : "Create Account"}
                    </button>
                </form>
            </div>
        </div>
    );
}
