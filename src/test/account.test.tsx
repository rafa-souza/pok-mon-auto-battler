import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ update: vi.fn(), navigate: vi.fn() }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      update: mocks.update,
      select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { id: "u1", display_name: "Tamer" }, error: null }) }) }),
    }),
  },
}));

vi.mock("@tanstack/react-router", async importOriginal => {
  const original = await importOriginal<typeof import("@tanstack/react-router")>();
  return { ...original, useNavigate: () => mocks.navigate, Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a> };
});

import { Profile } from "@/routes/account";

afterEach(cleanup);
beforeEach(() => { vi.clearAllMocks(); });

function renderProfile() {
  const queries = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });
  queries.setQueryData(["player-profile", "u1"], { id: "u1", display_name: "Tamer" });
  return render(<QueryClientProvider client={queries}><Profile id="u1"/></QueryClientProvider>);
}

describe("player profile", () => {
  it("saves the tamer name and opens the main page", async () => {
    const single = vi.fn().mockResolvedValue({ data: { id: "u1", display_name: "Rafa" }, error: null });
    mocks.update.mockImplementation(() => ({ eq: () => ({ select: () => ({ single }) }) }));
    renderProfile();
    fireEvent.change(screen.getByLabelText("Tamer name"), { target: { value: "Rafa" } });
    fireEvent.submit(screen.getByRole("button", { name: /save and continue/i }).closest("form") as HTMLFormElement);
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ to: "/" }));
    expect(mocks.update).toHaveBeenCalledWith({ display_name: "Rafa" });
  });

  it("offers no digimon avatar choice", () => {
    renderProfile();
    expect(screen.queryByText(/digimon avatar/i)).toBeNull();
  });
});
