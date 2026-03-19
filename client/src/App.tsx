import { Switch, Route, useLocation, Link } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Atom, Users, Map as MapIcon, Home, Sun, Moon } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { useTheme } from "@/components/theme-provider";
import Landing from "@/pages/landing";
import Assessment from "@/pages/assessment";
import Results from "@/pages/results";
import Colleagues from "@/pages/colleagues";
import ColleagueDetail from "@/pages/colleague-detail";
import StakeholderMapPage from "@/pages/stakeholder-map";
import NotFound from "@/pages/not-found";

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      data-testid="button-theme-toggle"
    >
      {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </Button>
  );
}

function NavBar() {
  const [location] = useLocation();
  const userAssessment = useAppStore((s) => s.userAssessment);

  const isAssessment = location.startsWith("/assessment");
  if (isAssessment) return null;

  const links = [
    { href: "/", label: "Home", icon: Home },
    ...(userAssessment
      ? [
          { href: "/results", label: "Results", icon: Atom },
          { href: "/colleagues", label: "Colleagues", icon: Users },
          { href: "/stakeholder-map", label: "Stakeholder Map", icon: MapIcon },
        ]
      : []),
  ];

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-xl" style={{ background: "var(--glass-bg)" }}>
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 flex-shrink-0">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-foreground">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-background">
              <path d="M9 2v7.17L4.53 17.59A3 3 0 0 0 7.11 22h9.78a3 3 0 0 0 2.58-4.41L15 9.17V2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M9 2h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
              <path d="M5 16h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
              <circle cx="10" cy="18.5" r="1" fill="currentColor"/>
              <circle cx="14" cy="18.5" r="1" fill="currentColor"/>
              <circle cx="12" cy="12" r="1" fill="currentColor"/>
            </svg>
          </div>
          <span className="font-semibold hidden sm:inline">Work Chemistry</span>
        </Link>

        <div className="flex items-center gap-1">
          {links.map((link) => (
            <Link key={link.href} href={link.href}>
              <Button
                variant="ghost"
                size="sm"
                className={`gap-2 ${location === link.href ? "bg-primary/10 text-primary" : ""}`}
                data-testid={`nav-${link.label.toLowerCase()}`}
              >
                <link.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{link.label}</span>
              </Button>
            </Link>
          ))}
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/assessment" component={Assessment} />
      <Route path="/results" component={Results} />
      <Route path="/colleagues" component={Colleagues} />
      <Route path="/colleagues/:id" component={ColleagueDetail} />
      <Route path="/stakeholder-map" component={StakeholderMapPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeProvider>
          <div className="min-h-screen bg-background text-foreground">
            <NavBar />
            <Router />
          </div>
          <Toaster />
        </ThemeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
