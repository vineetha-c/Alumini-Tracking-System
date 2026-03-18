import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import { Layout } from "@/components/layout";

import Home from "@/pages/home";
import Login from "@/pages/login";
import Register from "@/pages/register";
import AlumniDashboard from "@/pages/alumni-dashboard";
import AdminDashboard from "@/pages/admin-dashboard";
import ConnectPage from "@/pages/connect";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ component: Component, allowedRole }: { component: React.ComponentType, allowedRole?: 'alumni' | 'admin' }) {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  
  if (!user) {
    navigate("/login");
    return null;
  }
  if (allowedRole && user.role !== allowedRole) {
    navigate("/");
    return null;
  }
  
  return <Component />;
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        <Route path="/connect" component={ConnectPage} />
        
        <Route path="/alumni">
          {() => <ProtectedRoute component={AlumniDashboard} allowedRole="alumni" />}
        </Route>
        
        <Route path="/admin">
          {() => <ProtectedRoute component={AdminDashboard} allowedRole="admin" />}
        </Route>
        
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
