import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { AICopilot } from "@/components/dashboard/AICopilot";
import { useAuth } from "@/hooks/useAuth";
import Dashboard from "./pages/Dashboard";
import ModelRegistry from "./pages/ModelRegistry";
import ModelInventory from "./pages/ModelInventory";
import AuditVault from "./pages/AuditVault";
import IncidentLogs from "./pages/IncidentLogs";
import Reports from "./pages/Reports";
import APIExplorer from "./pages/APIExplorer";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedLayout() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar />
      <main className="flex-1 overflow-y-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/registry" element={<ModelRegistry />} />
          <Route path="/inventory" element={<ModelInventory />} />
          <Route path="/audit" element={<AuditVault />} />
          <Route path="/incidents" element={<IncidentLogs />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/api-explorer" element={<APIExplorer />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <AICopilot />
    </div>
  );
}

function AuthRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Auth />;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={<AuthRoute />} />
          <Route path="/*" element={<ProtectedLayout />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
