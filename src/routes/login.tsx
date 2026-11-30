import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { GROK_PROVIDERS, authEnabled, signIn } from "@/lib/auth/client";
import { brokerEnabled } from "@/lib/auth/gates";
import { EmailSignInForm } from "@/components/email-sign-in";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in · Line Desk" }] }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();

  return (
    <main className="grid min-h-dvh place-items-center bg-bg px-4">
      <div className="w-full max-w-sm">
        <p className="text-xs font-medium tracking-[0.16em] text-faint uppercase">Line Desk</p>
        <h1 className="mt-2 text-2xl font-medium tracking-tight">Sign in to the desk</h1>
        <p className="mt-2 text-sm text-muted">
          Email and password. After that, create the WordPressistic desk or join it with the team
          code.
        </p>
        <div className="mt-6">
          <EmailSignInForm onSignedIn={() => navigate({ to: "/" })} />
        </div>
        {authEnabled && brokerEnabled ? (
          <div className="mt-6 grid gap-2">
            {GROK_PROVIDERS.map((provider) => (
              <button
                key={provider.providerId}
                type="button"
                onClick={() => signIn(provider.providerId, { callbackURL: "/" })}
                className="min-h-11 cursor-pointer rounded-md border border-line bg-surface px-4 text-sm font-medium text-fg"
              >
                Continue with {provider.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </main>
  );
}
