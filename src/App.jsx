import { AuthProvider, useAuth } from "./auth/AuthContext";
import LoginPage from "./pages/Login";
import Dashboard from "./pages/Dashboard";

function AppInner() {
  const { user } = useAuth();
  return user ? <Dashboard /> : <LoginPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
