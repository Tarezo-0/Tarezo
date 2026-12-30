import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Login from "./pages/Login";
import { getLocale, setLocale } from "./lib/i18n";
const paths = [
  "/",
  "/projects",
  "/workflows",
  "/agents",
  "/approvals",
  "/library",
  "/revenue",
  "/integrations",
  "/security",
  "/settings",
  "/assistant",
];
export default function App() {
  setLocale(getLocale());
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark" switchable>
        <TooltipProvider>
          <Toaster position="top-center" />
          <Switch>
            <Route path="/login" component={Login} />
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
