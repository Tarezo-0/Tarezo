import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { useEffect } from "react";
import { toast } from "sonner";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { loginErrorMessage } from "./const";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import { getLocale, setLocale } from "./lib/i18n";
const paths = [
  "/",
  "/projects",
  "/workflows",
  "/agents",
  "/approvals",
  "/library",
  "/timing",
  "/pip",
  "/pip-production",
  "/revenue",
  "/connect",
  "/integrations",
  "/security",
  "/settings",
  "/assistant",
];
export default function App() {
  setLocale(getLocale());
  useEffect(() => {
    const message = loginErrorMessage();
    if (message) toast.error(message);
  }, []);
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark" switchable>
        <TooltipProvider>
          <Toaster position="top-center" />
          <Switch>
            {paths.map(path => (
              <Route key={path} path={path} component={Home} />
            ))}
            <Route path="/404" component={NotFound} />
            <Route component={NotFound} />
          </Switch>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
