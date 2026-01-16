import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";

// Public pages
import Feeds from "./pages/Feeds";
import TeamStats from "./pages/TeamStats";
import PlayerStats from "./pages/PlayerStats";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import LiveMatchView from "./pages/LiveMatchView";

// Dashboard pages
import Dashboard from "./pages/Dashboard";
import TeamsPage from "./pages/dashboard/Teams";
import PlayersPage from "./pages/dashboard/Players";
import MatchesPage from "./pages/dashboard/Matches";
import MatchRequestsPage from "./pages/dashboard/MatchRequests";
import LiveMatchControl from "./pages/dashboard/LiveMatchControl";
import StatsPage from "./pages/dashboard/Stats";
import SettingsPage from "./pages/dashboard/Settings";
import MessagesPage from "./pages/Messages";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Protected route wrapper
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
}

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<Feeds />} />
      <Route path="/match/:id" element={<LiveMatchView />} />
      <Route path="/team-stats" element={<TeamStats />} />
      <Route path="/player-stats" element={<PlayerStats />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Protected dashboard pages */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/dashboard/teams" element={<ProtectedRoute><TeamsPage /></ProtectedRoute>} />
      <Route path="/dashboard/players" element={<ProtectedRoute><PlayersPage /></ProtectedRoute>} />
      <Route path="/dashboard/matches" element={<ProtectedRoute><MatchesPage /></ProtectedRoute>} />
      <Route path="/dashboard/live-control" element={<ProtectedRoute><LiveMatchControl /></ProtectedRoute>} />
      <Route path="/dashboard/match-requests" element={<ProtectedRoute><MatchRequestsPage /></ProtectedRoute>} />
      <Route path="/dashboard/stats" element={<ProtectedRoute><StatsPage /></ProtectedRoute>} />
      <Route path="/dashboard/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
      <Route path="/dashboard/messages" element={<ProtectedRoute><MessagesPage /></ProtectedRoute>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
