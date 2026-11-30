/**
 * Server-side Telnyx configuration (server-only).
 *
 * The desk used to require every operator to paste a Telnyx API key into their
 * own browser (localStorage) before anything worked, so the sidebar sat on
 * "API key needed" forever and the Telnyx pages were unusable on a shared team
 * desk. The deployment already carries the account credentials as env vars —
 * they were simply never read.
 *
 * Resolution order for a key:
 *   1. the key the caller sends (a personal key pasted in Settings) — it wins,
 *   2. the team key on the server (`Telnyx_API_key`),
 *   3. nothing — the caller is told to enter a key.
 *
 * Only the ACCOUNT PUBLIC key leaves the server. The API key itself never
 * crosses to the browser: `telnyxStatus()` reports whether a key exists, not
 * what it is.
 */

const readEnv = (key: string): string | undefined => {
  const value = process.env[key]?.trim();
  return value ? value : undefined;
};

/** The team Telnyx API key, when the deployment has one configured. */
export function serverTelnyxApiKey(): string | undefined {
  return readEnv("Telnyx_API_key") ?? readEnv("TELNYX_API_KEY");
}

/** The team Telnyx account public key (used to verify inbound webhooks). */
export function serverTelnyxPublicKey(): string | undefined {
  return readEnv("Telnyx_Public_Key") ?? readEnv("TELNYX_PUBLIC_KEY");
}

/** The default business line the desk sends from. */
export function serverBusinessNumber(): string | undefined {
  return readEnv("Telnyx_Business_Number") ?? readEnv("TELNYX_BUSINESS_NUMBER");
}

export type TelnyxStatus = {
  /** True when a key is available — server-side or already on this device. */
  configured: boolean;
  /** True when the key that will be used is the team key on the server. */
  usingServerKey: boolean;
  /** The account public key — public by design, safe for the browser. */
  publicKey: string;
  /** The default business line. */
  number: string;
};

/**
 * Connection status for the UI. Deliberately carries NO secret: it says
 * whether a key exists, not what it is.
 */
export function telnyxStatus(): TelnyxStatus {
  const serverKey = serverTelnyxApiKey();
  return {
    configured: Boolean(serverKey),
    usingServerKey: Boolean(serverKey),
    publicKey: serverTelnyxPublicKey() ?? "",
    number: serverBusinessNumber() ?? "",
  };
}
