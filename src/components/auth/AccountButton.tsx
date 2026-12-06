import { Link } from "@tanstack/react-router";
import { UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "./auth-context";

export function AccountButton() {
  const { user, loading } = useAuth();
  return <Button asChild variant="ghost" size="sm" className="gap-1.5 text-xs">
    <Link to={user ? "/account" : "/auth"}><UserRound className="h-4 w-4" />{loading ? "Account" : user ? "My profile" : "Sign in"}</Link>
  </Button>;
}