import { createContext, useContext, useState, ReactNode } from "react";
import { useLocation } from "wouter";
import type { LoginResponseRole } from "@workspace/api-client-react";

export type User = {
  id: number;
  name: string;
  email: string;
  role: LoginResponseRole;
} | null;

interface AuthContextType {
  user: User;
  login: (userData: NonNullable<User>) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [, setLocation] = useLocation();
  const [user, setUser] = useState<User>(() => {
    try {
      const stored = localStorage.getItem("alumniUser");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const login = (userData: NonNullable<User>) => {
    setUser(userData);
    localStorage.setItem("alumniUser", JSON.stringify(userData));
    if (userData.role === "admin") {
      setLocation("/admin");
    } else {
      setLocation("/alumni");
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("alumniUser");
    setLocation("/login");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
