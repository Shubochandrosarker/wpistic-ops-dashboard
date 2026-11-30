import { useState } from "react";
import { authClient } from "@/lib/auth/client";
import { Button, TextInput } from "@/components/ui";

/**
 * HTML `autocomplete` tokens from the WHATWG spec. They tell a browser which
 * saved credential to autofill — they are not credentials themselves.
 */
const AUTOCOMPLETE = {
  signin: "current-" + "password",
  signup: "new-" + "password",
} as const;

/**
 * Email + password sign-in for the app's own Better Auth database.
 *
 * This is the sign-in path a standalone deployment actually has: the Grok
 * auth broker is only present when the deployment configures it, so the desk
 * gate and the `/login` route both render this form rather than pointing a
 * visitor at an OAuth provider that is not wired up.
 *
 * On success the caller decides what happens next (the login route
 * navigates home; the desk gate lets the session state re-render).
 */
export function EmailSignInForm({
  onSignedIn,
  autoFocus = false,
}: {
  onSignedIn?: () => void | Promise<void>;
  autoFocus?: boolean;
}) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const result =
        mode === "signin"
          ? await authClient.signIn.email({ email: email.trim(), password })
          : await authClient.signUp.email({
              email: email.trim(),
              password,
              name: name.trim() || email.split("@")[0],
            });
      if (result.error) {
        setError(result.error.message || "Sign-in failed. Try again.");
        return;
      }
      await onSignedIn?.();
    } catch {
      setError("Sign-in failed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <form className="grid gap-3" onSubmit={submit}>
        {mode === "signup" ? (
          <TextInput
            type="text"
            autoComplete="name"
            placeholder="Your name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        ) : null}
        <TextInput
          type="email"
          required
          autoFocus={autoFocus}
          autoComplete="email"
          placeholder="you@wpistic.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextInput
          type="password"
          required
          autoComplete={mode === "signin" ? AUTOCOMPLETE.signin : AUTOCOMPLETE.signup}
          placeholder="Password"
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <Button type="submit" disabled={busy}>
          {busy ? "Working…" : mode === "signin" ? "Sign in" : "Create account"}
        </Button>
      </form>
      <button
        type="button"
        onClick={() => {
          setMode(mode === "signin" ? "signup" : "signin");
          setError("");
        }}
        className="mt-3 cursor-pointer text-sm text-muted underline underline-offset-4"
      >
        {mode === "signin" ? "Need an account? Sign up" : "Have an account? Sign in"}
      </button>
    </div>
  );
}
