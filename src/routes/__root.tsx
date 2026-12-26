import type { QueryClient } from "@tanstack/react-query";
import { HeadContent, Scripts, createRootRouteWithContext } from "@tanstack/react-router";
import { ErrorScreen } from "@/components/error-screen";
import { Header } from "@/components/header";
import { SkipLink } from "@/components/skip-link";
import appCss from "@/index.css?url";
import { StrictMode } from "react";
import { defaultTitle } from "@/utils/default-title";
import { siteMeta } from "@/utils/og-card";
import { siteOrigin } from "@/utils/site-origin";
import { imageOrigin } from "@/utils/tmdb-image";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: ({ matches }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { title: defaultTitle(matches) },
      ...siteMeta(siteOrigin()),
    ],
    links: [
      { rel: "preconnect", href: imageOrigin },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: () => <ErrorScreen />,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        <StrictMode>
          <SkipLink />
          <Header />
          {children}
        </StrictMode>
        <Scripts />
      </body>
    </html>
  );
}
