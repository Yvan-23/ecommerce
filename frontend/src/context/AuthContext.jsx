import { createContext, useContext, useState } from "react";
import { API_URL } from "../api";

const AuthContext = createContext(null);

// Read the saved login when the app starts
function loadUser() {
  try {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

// Send a POST request. Throws an Error with the backend's message if it fails.
async function postJson(path, body) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }
  return data;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser);

  async function login(email, password) {
    const data = await postJson("/auth/login", { email, password });
    localStorage.setItem("user", JSON.stringify(data));
    setUser(data);
  }

  async function register(name, email, password) {
    await postJson("/users/register", { name, email, password });
    await login(email, password);   // log the new customer in straight away
  }

  function logout() {
    localStorage.removeItem("user");
    setUser(null);
  }

  const value = {
    user,
    isLoggedIn: user !== null,
    isAdmin: user?.role === "ADMIN",
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}