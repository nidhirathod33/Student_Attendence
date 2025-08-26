import React, { ReactNode } from "react";
import { useAuth } from "../hooks/useAuth";
import AuthForm from "./auth/AuthForm";
import AnimatedBackground from "./ui/AnimatedBackground";

interface ProtectedRouteProps {
  children: ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <AnimatedBackground />
        <div className="text-white text-xl">Loading App</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen relative">
        <AnimatedBackground />
        <AuthForm />
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
