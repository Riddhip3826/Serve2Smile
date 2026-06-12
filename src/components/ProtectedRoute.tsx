import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth, Role } from "../context/AuthContext";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  allowedRoles?: Role[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { currentUser, userProfile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Not logged into Firebase
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // Logged in to Firebase but profile isn't fully set up yet
  // This can happen briefly on first login link verification before they fill out their profile.
  if (!userProfile && location.pathname !== "/onboarding") {
     return <Navigate to="/onboarding" replace />;
  }

  // Profile exists, but if we need a specific role and they don't have it
  if (userProfile && allowedRoles && !allowedRoles.includes(userProfile.role)) {
    return <Navigate to="/" replace />; // unauthorized
  }

  return <Outlet />;
}
