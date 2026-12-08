import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sprite } from "@/components/game/bits";
import { spriteHitBox } from "@/components/game/sprite-sizing";

/**
 * A creature that flanks the auth header: scaled to a shared visible height and
 * pushed outward so its opaque body — not the transparent GIF padding — lines up
 * with the edge of the form controls below it.
 */
function Flank({ id, star, height, side }: { id: number; star: number; height: number; side: "left" | "right" }) {
  const probe = spriteHitBox(id, star, 100);
  const size = (100 * height) / Math.max(probe.height, 1);
  const box = spriteHitBox(id, star, size);
  const inset = side === "left" ? box.left : size - (box.left + box.width);
  // The GIF's own padding puts the body off-center inside its frame; pull it to the frame's
  // vertical center so both flanks sit on the same line.
  const lift = size / 2 - (box.top + box.height / 2);
  return (
    <span
      aria-hidden="true"
      className="relative block shrink-0"
      style={{
        width: size,
        height: size,
        transform: `translateY(${lift}px)`,
        ...(side === "left" ? { marginLeft: -inset } : { marginRight: -inset }),
      }}
    >
      <Sprite id={id} star={star} size={size}/>
    </span>
  );
}

export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-5 py-6">
    <Button asChild variant="ghost" className="mb-8 self-start"><Link to="/"><ArrowLeft />Back to game</Link></Button>
    <div className="mb-6 flex items-center justify-between gap-3">
      <Flank id={43} star={2} height={92} side="left"/>
      <div className="min-w-0 flex-1 text-center">
        <p className="digi-title font-display text-xl">Digi Tactics</p>
        <h1 className="mt-1 font-display text-lg text-accent">{title}</h1>
      </div>
      <Flank id={56} star={1} height={92} side="right"/>
    </div>
    {children}
  </main>;
}
