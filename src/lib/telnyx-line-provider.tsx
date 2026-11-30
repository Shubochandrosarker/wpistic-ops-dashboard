import type { ReactNode } from "react";
import { TelnyxLineContext, type TelnyxLineState } from "./telnyx-line-context";

/**
 * Puts the server-resolved Telnyx line state in reach of every route, so the
 * sidebar and the Telnyx pages agree on whether the line is connected from the
 * very first paint.
 */
export function TelnyxLineProvider({
  value,
  children,
}: {
  value: TelnyxLineState | null;
  children: ReactNode;
}) {
  return <TelnyxLineContext.Provider value={value}>{children}</TelnyxLineContext.Provider>;
}
