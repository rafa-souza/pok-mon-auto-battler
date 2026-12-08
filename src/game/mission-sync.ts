import { supabase } from "@/integrations/supabase/client";
import { mergeClears, writeClears, type MissionId } from "./missions";

type Clears = Record<MissionId, number>;

/** Pull the player's saved clears, merge with this device, and push anything newer. */
export async function syncClears(userId: string, local: Clears): Promise<Clears> {
  const { data, error } = await supabase.from("mission_clears").select("mission_id, star").eq("user_id", userId);
  if (error) return local;
  const remote: Partial<Clears> = {};
  for (const row of data ?? []) remote[row.mission_id as MissionId] = row.star;
  const merged = mergeClears(local, remote);
  const upserts = (Object.keys(merged) as MissionId[])
    .filter((id) => merged[id] > 0 && merged[id] > (remote[id] ?? 0))
    .map((id) => ({ user_id: userId, mission_id: id, star: merged[id], updated_at: new Date().toISOString() }));
  if (upserts.length) await supabase.from("mission_clears").upsert(upserts);
  writeClears(merged);
  return merged;
}
