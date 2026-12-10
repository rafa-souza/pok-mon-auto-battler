import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const mocks = vi.hoisted(() => ({ signUp: vi.fn(), signInWithPassword: vi.fn(), resetPasswordForEmail: vi.fn(), navigate: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: mocks } }));
vi.mock("@/components/auth/auth-context", () => ({ useAuth: () => ({ user: null, loading: false, recovery: false }) }));
vi.mock("@tanstack/react-router", async importOriginal => {
  const original = await importOriginal<typeof import("@tanstack/react-router")>();
  return { ...original, useNavigate: () => mocks.navigate, Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a> };
});
import { AuthPage } from "@/routes/auth";

afterEach(cleanup);
beforeEach(() => { vi.clearAllMocks(); });

describe("player accounts", () => {
  it("keeps an unconfirmed registration signed out and includes the player name", async () => {
    mocks.signUp.mockResolvedValue({ data: { session: null }, error: null });
    render(<AuthPage/>);
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Register" }), { button: 0, ctrlKey: false });
    fireEvent.change(screen.getByLabelText("Tamer name"), { target: { value: "Rafa" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "tamer@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "test-password" } });
    fireEvent.submit(screen.getByRole("button", { name: "Create account" }).closest("form") as HTMLFormElement);
    await waitFor(() => expect(mocks.signUp).toHaveBeenCalled());
    expect(mocks.signUp.mock.calls[0][0].options.data.display_name).toBe("Rafa");
    expect(mocks.signUp.mock.calls[0][0].options.emailRedirectTo).toBe(window.location.origin);
    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it("opens the main page once a registration is confirmed", async () => {
    mocks.signUp.mockResolvedValue({ data: { session: { access_token: "test-session" } }, error: null });
    render(<AuthPage/>);
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Register" }), { button: 0, ctrlKey: false });
    fireEvent.change(screen.getByLabelText("Tamer name"), { target: { value: "Rafa" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "tamer@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "test-password" } });
    fireEvent.submit(screen.getByRole("button", { name: "Create account" }).closest("form") as HTMLFormElement);
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ to: "/" }));
  });

  it("opens the player's profile after successful password login", async () => {
    mocks.signInWithPassword.mockResolvedValue({ error: null });
    render(<AuthPage/>);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "tamer@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "test-password" } });
    fireEvent.submit(screen.getByRole("button", { name: "Sign in" }).closest("form") as HTMLFormElement);
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ to: "/account" }));
  });

  it("sends recovery links to the dedicated reset page", async () => {
    mocks.resetPasswordForEmail.mockResolvedValue({ error: null });
    render(<AuthPage/>);
    fireEvent.click(screen.getByRole("button", { name: "Forgot password?" }));
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "tamer@example.com" } });
    fireEvent.submit(screen.getByRole("button", { name: "Send reset link" }).closest("form") as HTMLFormElement);
    await waitFor(() => expect(mocks.resetPasswordForEmail).toHaveBeenCalledWith("tamer@example.com", { redirectTo: `${window.location.origin}/reset-password` }));
  });

  it("offers only email and password sign-in", () => {
    render(<AuthPage/>);
    expect(screen.queryByText(/continue with google/i)).toBeNull();
    expect(screen.queryByText(/continue with lovable/i)).toBeNull();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeTruthy();
  });
});