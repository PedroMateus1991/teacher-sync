import { NavLink } from "react-router-dom";
import { CalendarCheck, Shield, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const navCls = ({ isActive }: { isActive: boolean }) =>
    cn(
      "px-3 py-2 rounded-md text-sm transition-colors",
      isActive ? "bg-accent text-primary" : "hover:bg-accent/60"
    );

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur">
      <div className="container mx-auto flex h-14 items-center justify-between">
        <NavLink to="/" className="flex items-center gap-2">
          <div className="size-8 rounded-md bg-[hsl(var(--brand))] text-[hsl(var(--brand-contrast))] grid place-items-center shadow-[var(--shadow-elevated)]">
            <CalendarCheck className="h-4 w-4" />
          </div>
          <span className="font-semibold">Agenda Do Professor</span>
        </NavLink>

        <nav className="hidden md:flex items-center gap-1">
          <NavLink to="/professor" className={navCls}>
            <Users className="mr-2 h-4 w-4" /> Professor
          </NavLink>
          <NavLink to="/admin" className={navCls}>
            <Shield className="mr-2 h-4 w-4" /> Admin
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <NavLink to="/professor">
            <Button variant="hero" size="sm">Acessar Professor</Button>
          </NavLink>
        </div>
      </div>
    </header>
  );
}
