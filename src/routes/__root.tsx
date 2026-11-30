import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { shareHostFn } from "@/lib/share-host";
import { telnyxStatusFn } from "@/lib/fns";
import { TelnyxLineProvider } from "@/lib/telnyx-line-provider";
import type { TelnyxLineState } from "@/lib/telnyx-line-context";
import appCss from "../styles.css?url";

const APP_NAME = "Line Desk";

export const Route = createRootRoute({
  loader: async () => {
    // The Telnyx line state is resolved here so the FIRST PAINT is correct.
    // Reading it in a component effect instead meant the server-rendered HTML
    // claimed "API key needed" for a moment before the browser corrected it.
    const [host, telnyx] = await Promise.all([
      shareHostFn().catch(() => ""),
      telnyxStatusFn().catch(() => null),
    ]);
    return {
      host: typeof host === "string" ? host : "",
      telnyx: telnyx
        ? {
            configured: telnyx.configured,
            usingServerKey: telnyx.usingServerKey,
            publicKey: telnyx.publicKey,
            number: telnyx.number,
          }
        : null,
    };
  },
  head: ({ loaderData }) => {
    const host = loaderData?.host ?? "";
    const xBanner = host ? `https://${host}/x-banner.jpg` : "";
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title: APP_NAME },
        {
          name: "description",
          content: "WhatsApp and SMS desk for the WordPressistic US business line.",
        },
        { name: "theme-color", content: "#0c1110" },
        ...(xBanner ? [{ property: "og:image", content: xBanner }] : []),
      ],
      links: [
        { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
        { rel: "stylesheet", href: appCss },
        { rel: "manifest", href: "/__grok/manifest.webmanifest" },
        { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
      ],
    };
  },
  component: RootDocument,
});

function RootDocument() {
  const data = Route.useLoaderData();
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <AuthProvider>
          <TelnyxLineProvider value={(data?.telnyx ?? null) as TelnyxLineState | null}>
            <Outlet />
          </TelnyxLineProvider>
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  );
}
