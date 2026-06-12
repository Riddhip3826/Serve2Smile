import { createContext, useContext, useEffect, useState, ReactNode } from "react";
// Removed Firebase specific imports since we are using custom JWTs for email OTP
// We keep the old types to not break the rest of the app immediately
import { supabase } from "../lib/supabase"; 

export type Role = "DONOR" | "NGO" | "VOLUNTEER" | "ADMIN";

export interface UserProfile {
  id: string; // from Prisma mapping/Supabase
  supabaseId: string; // The firebase UID or similar mapping if we chose to align them
  firebaseUid: string;
  email: string;
  name: string;
  role: Role;
  avatarUrl?: string;
}

interface CustomAuthUser {
  uid: string;
  email: string;
  username: string;
  avatarUrl?: string;
  token: string;
}

interface AuthContextType {
  currentUser: CustomAuthUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  login: (token: string, email: string, uid: string, username: string, avatarUrl?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  currentUser: null,
  userProfile: null,
  loading: true,
  login: async () => {},
  logout: async () => {},
  refreshProfile: async () => {}
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<CustomAuthUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (uid: string, email: string) => {
    try {
      const response = await fetch(`/api/users/me?uid=${uid}&email=${email}`);
      if (response.ok) {
        const data = await response.json();
        setUserProfile(data);
      } else {
        setUserProfile(null);
        if (response.status === 404 || response.status === 401) {
          // If the profile no longer exists (e.g. database wiped), log out
          logout();
        }
      }
    } catch (error) {
      console.error("Failed to fetch user profile:", error);
      setUserProfile(null);
    }
  };

  const login = async (token: string, email: string, uid: string, username: string, avatarUrl?: string) => {
    localStorage.setItem("authToken", token);
    localStorage.setItem("authEmail", email);
    localStorage.setItem("authUid", uid);
    localStorage.setItem("authUsername", username);
    if (avatarUrl) localStorage.setItem("authAvatarUrl", avatarUrl);
    const user = { token, email, uid, username, avatarUrl };
    setCurrentUser(user);
    await fetchProfile(uid, email);
  };

  const refreshProfile = async () => {
    if (currentUser && currentUser.email) {
      await fetchProfile(currentUser.uid, currentUser.email);
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem("authToken");
      const email = localStorage.getItem("authEmail");
      const uid = localStorage.getItem("authUid");
      const username = localStorage.getItem("authUsername") || "";
      const avatarUrl = localStorage.getItem("authAvatarUrl") || undefined;

      if (token && email && uid) {
        setCurrentUser({ token, email, uid, username, avatarUrl });
        await fetchProfile(uid, email);
      } else {
        setCurrentUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const logout = async () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("authEmail");
    localStorage.removeItem("authUid");
    localStorage.removeItem("authUsername");
    localStorage.removeItem("authAvatarUrl");
    setCurrentUser(null);
    setUserProfile(null);
  };

  return (
    <AuthContext.Provider value={{ currentUser, userProfile, loading, login, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}
