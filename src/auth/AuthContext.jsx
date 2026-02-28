import { createContext, useContext, useState } from "react";
import { DEFAULT_USERS } from "./users";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const STORAGE_KEY = "turtlebot3_users";

  const loadUsers = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return DEFAULT_USERS.slice();
  };

  const saveUsers = (arr) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
    } catch {}
  };

  const [users, setUsers] = useState(() => loadUsers());

  const register = (username, password) => {
    if (!username || !password) return { ok: false, message: "Missing fields" };
    if (users.some((u) => u.username === username)) {
      return { ok: false, message: "Username already exists" };
    }

    const newUsers = users.concat({ username, password, role: "user" });
    setUsers(newUsers);
    saveUsers(newUsers);
    return { ok: true };
  };

  const login = (username, password) => {
    const found = users.find(
      (u) => u.username === username && u.password === password
    );
    if (!found) return false;

    setUser({ username: found.username, role: found.role });
    return true;
  };

  const logout = () => setUser(null);

  const addUser = (username, password, role = "user") => {
    if (!username || !password) return { ok: false, message: "Missing fields" };
    if (users.some((u) => u.username === username)) {
      return { ok: false, message: "Username already exists" };
    }

    const newUsers = users.concat({ username, password, role });
    setUsers(newUsers);
    saveUsers(newUsers);
    return { ok: true };
  };

  const removeUser = (username) => {
    if (!users.some((u) => u.username === username)) {
      return { ok: false, message: "User not found" };
    }

    const newUsers = users.filter((u) => u.username !== username);
    setUsers(newUsers);
    saveUsers(newUsers);
    if (user && user.username === username) setUser(null);
    return { ok: true };
  };

  const resetUsers = () => {
    const defaults = DEFAULT_USERS.slice();
    setUsers(defaults);
    saveUsers(defaults);
    setUser(null);
    return { ok: true };
  };

  return (
    <AuthContext.Provider
      value={{ user, login, register, logout, addUser, removeUser, resetUsers, users }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
