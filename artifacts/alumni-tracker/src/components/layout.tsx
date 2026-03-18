import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { GraduationCap, LogOut, LayoutDashboard, UserCircle, Menu, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="bg-primary/10 p-2 rounded-xl">
                <GraduationCap className="w-6 h-6 text-primary" />
              </div>
              <Link href="/" className="font-display font-bold text-xl text-foreground">
                AlumTrack
              </Link>
            </div>

            <nav className="hidden md:flex items-center gap-6">
              <Link
                href="/"
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  location === "/" ? "text-primary" : "text-muted-foreground"
                }`}
              >
                Home
              </Link>
              <Link
                href="/connect"
                className={`flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-primary ${
                  location === "/connect" ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <Rocket className="w-3.5 h-3.5" />
                Industry Connect
              </Link>
              
              {!user ? (
                <div className="flex items-center gap-4 border-l pl-6 border-border">
                  <Link
                    href="/login"
                    className="text-sm font-medium text-foreground hover:text-primary transition-colors"
                  >
                    Log in
                  </Link>
                  <Link href="/register">
                    <Button className="rounded-full shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30 transition-all hover:-translate-y-0.5">
                      Register
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="flex items-center gap-4 border-l pl-6 border-border">
                  <Link href={user.role === "admin" ? "/admin" : "/alumni"}>
                    <Button variant="ghost" className="text-sm font-medium">
                      <LayoutDashboard className="w-4 h-4 mr-2" />
                      Dashboard
                    </Button>
                  </Link>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="rounded-full gap-2 pl-2 pr-4">
                        <UserCircle className="w-5 h-5 text-primary" />
                        <span className="text-sm">{user.name}</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive cursor-pointer">
                        <LogOut className="w-4 h-4 mr-2" />
                        Log out
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}
            </nav>

            {/* Mobile Nav Toggle */}
            <div className="md:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="w-6 h-6" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <Link href="/">
                    <DropdownMenuItem className="cursor-pointer">Home</DropdownMenuItem>
                  </Link>
                  <Link href="/connect">
                    <DropdownMenuItem className="cursor-pointer">Industry Connect</DropdownMenuItem>
                  </Link>
                  {!user ? (
                    <>
                      <Link href="/login">
                        <DropdownMenuItem className="cursor-pointer">Log in</DropdownMenuItem>
                      </Link>
                      <Link href="/register">
                        <DropdownMenuItem className="cursor-pointer font-medium text-primary">Register</DropdownMenuItem>
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link href={user.role === "admin" ? "/admin" : "/alumni"}>
                        <DropdownMenuItem className="cursor-pointer">Dashboard</DropdownMenuItem>
                      </Link>
                      <DropdownMenuItem onClick={logout} className="text-destructive cursor-pointer">
                        Log out
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col">{children}</main>

      <footer className="bg-white border-t border-border mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-muted-foreground" />
              <span className="font-display font-semibold text-muted-foreground">AlumTrack</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} University Alumni Network. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
