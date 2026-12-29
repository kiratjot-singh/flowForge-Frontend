import { Routes, Route } from "react-router-dom";

import Dashboard from "../pages/dashboard";
import DeploymentDetails from "../pages/DeploymentDetails";
import NotFound from "../pages/NotFound";
import CreateDeployment from "../pages/CreateDeployment";
import Welcome from "../pages/Welcome";
import Login from "../pages/Login";
import AuthCallback from "../pages/AuthCallback";
import ProtectedRoute from "../components/ProtectedRoute";
import ProjectDetails from "../pages/ProjectDetails";
import ProjectSettings from "../pages/ProjectSettings";
import HealthMetrics from "../pages/HealthMetrics";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/auth/callback" element={<AuthCallback />} />

      {/* Protected Routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/projects/:id"
        element={
          <ProtectedRoute>
            <ProjectDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/projects/:id/settings"
        element={
          <ProtectedRoute>
            <ProjectSettings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/deployments/:id"
        element={
          <ProtectedRoute>
            <DeploymentDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/deployments/:id/health-metrics"
        element={
          <ProtectedRoute>
            <HealthMetrics />
          </ProtectedRoute>
        }
      />
      <Route
        path="/deploy"
        element={
          <ProtectedRoute>
            <CreateDeployment />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}