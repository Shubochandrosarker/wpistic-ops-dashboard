import { createContext, useContext } from "react";

/**
 * Telnyx line state, resolved on the server by the root route loader.
 *
 * The desk can run on the team's key held on the server, so whether the line
 * is connected is a fact about the deployment, not about one browser. The root
 * loader resolves it and hands it down through context, so the server-rendered
 * HTML and the browser agree — no "API key needed" flash on first paint.
 */
export type TelnyxLineState = {
  /** True when a key is available — on the server, or already on this device. */
  configured: boolean;
  /** True when the key that will be used is the team key on the server. */
  usingServerKey: boolean;
  /** The account public key — public by design, safe for the browser. */
  publicKey: string;
  /** The default business line. */
  number: string;
};

export const TelnyxLineContext = createContext<TelnyxLineState | null>(null);

/** The resolved Telnyx line state, or null when it is not available. */
export function useTelnyxLine(): TelnyxLineState | null {
  return useContext(TelnyxLineContext);
}
