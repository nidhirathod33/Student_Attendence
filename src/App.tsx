import React, { useEffect } from "react";
import { BrowserRouter as Router } from "react-router-dom";
import { AuthProvider, useAuth } from "./hooks/useAuth.tsx";
import Navigation from "./components/layout/Navigation";
import ProtectedRoute from "./components/ProtectedRoute.tsx";
import FacultyDashboard from "./components/faculty/FacultyDashboard";
import StudentDashboard from "./components/student/StudentDashboard";
import ParentDashboard from "./components/parent/ParentDashboard";
import AnimatedBackground from "./components/ui/AnimatedBackground";

const AppContent: React.FC = () => {
  const { user, profile, loading } = useAuth();

  useEffect(() => {
    document.title = "AttendanceHub - Next-Gen Student Attendance Management";
  }, []);

  useEffect(() => {
    console.log("AppContent Auth state changed:", { user, profile, loading });
  }, [user, profile, loading]);

  if (loading) {
    console.log("AppContent is loading...");
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        <AnimatedBackground />
        <div>Loading App...</div>
      </div>
    );
  }

  const role = user?.user_metadata?.role || profile?.role;
  console.log("Detected role:", role);

  const renderDashboard = () => {
    switch (role) {
      case "faculty":
        console.log("Rendering FacultyDashboard");
        return <FacultyDashboard />;
      case "student":
        console.log("Rendering StudentDashboard");
        return <StudentDashboard />;
      case "parent":
        console.log("Rendering ParentDashboard");
        return <ParentDashboard />;
      default:
        console.warn("No role assigned or unknown role:", role);
        return (
          <div className="min-h-screen flex items-center justify-center text-white">
            <div>No role assigned. Please contact admin.</div>
          </div>
        );
    }
  };

  return (
    <ProtectedRoute>
      <Navigation />
      {renderDashboard()}
    </ProtectedRoute>
  );
};

function App() {
  useEffect(() => {
    console.log("App component mounted");
  }, []);

  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen relative">
          <AppContent />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
