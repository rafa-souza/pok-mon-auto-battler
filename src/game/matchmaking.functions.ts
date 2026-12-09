import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { matchmakingStateSchema } from "./matchmaking";

export const joinMatchmaking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ mode: z.literal("normal") }))
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabase.rpc("join_matchmaking", { p_mode: data.mode });
    if (error) {
      console.error("Matchmaking join failed", error.message);
      throw new Error("Could not join matchmaking. Please try again.");
    }
    return matchmakingStateSchema.parse(result);
  });

export const refreshMatchmaking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: result, error } = await context.supabase.rpc("refresh_matchmaking");
    if (error) {
      console.error("Matchmaking refresh failed", error.message);
      throw new Error("Could not refresh matchmaking.");
    }
    return matchmakingStateSchema.parse(result);
  });

export const leaveMatchmaking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: result, error } = await context.supabase.rpc("leave_matchmaking");
    if (error) {
      console.error("Matchmaking leave failed", error.message);
      throw new Error("Could not leave the queue.");
    }
    return matchmakingStateSchema.parse(result);
  });
