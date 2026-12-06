import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sprite } from "@/components/game/bits";

export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-5 py-6">
    <Button asChild variant="ghost" className="mb-8 self-start"><Link to="/"><ArrowLeft />Back to game</Link></Button>
    <div className="mb-6 flex items-center gap-3"><Sprite id={1} star={2} size={64}/><div><p className="digi-title font-display text-xl">Digi Tactics</p><h1 className="mt-1 font-display text-lg text-accent">{title}</h1></div></div>
    {children}
  </main>;
}