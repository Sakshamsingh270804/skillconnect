import { createContext, useContext, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { enrollApi } from "../api/clients";

const AuthContext = createContext(null);

// Confirmed backend shape: POST /auth/login returns { token, userId, name, email, role }.
// The user is saved next to the token so name and role survive a page refresh.
const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

const cleanRole = (r) => String(r ?? "").replace(/^ROLE_/, "").toUpperCase();

function readUser() {
  const token = localStorage.getItem("token");
  if (!token) return null;
  try {
    const d = jwtDecode(token);
    if (d.exp && d.exp * 1000 < Date.now()) {
      clearSession();
      return null;
    }
    const saved = JSON.parse(localStorage.getItem("user") || "null");
    return {
      userId: saved?.userId,
      name: saved?.name,
      email: saved?.email ?? d.sub,
      role: cleanRole(saved?.role ?? d.role),
    };
  } catch {
    clearSession();
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);

  const login = async (email, password) => {
    const { data } = await enrollApi.post("/auth/login", { email, password });
    if (!data?.token) throw new Error("Login response did not contain a token.");
    localStorage.setItem("token", data.token);
    localStorage.setItem(
      "user",
      JSON.stringify({ userId: data.userId, name: data.name, email: data.email, role: data.role })
    );
    const u = readUser();
    setUser(u);
    return u;
  };

  const register = (name, email, password) =>
    enrollApi.post("/auth/register", { name, email, password });

  const logout = () => {
    clearSession();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAdmin: user?.role === "ADMIN", login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
