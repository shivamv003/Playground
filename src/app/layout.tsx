import type { Metadata, Viewport } from "next";
import { RegisterServiceWorker } from "@/components/register-service-worker";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";

export const metadata: Metadata = {
  icons: {
    icon: "/icons/playground-192.png",
    apple: "/icons/playground-192.png",
  },
  title: {
    default: "Playground — Great ideas deserve the right people",
    template: "%s | Playground",
  },
  description:
    "Discover real-world problems and meet the people who want to solve them with you.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fffcf7" },
    { media: "(prefers-color-scheme: dark)", color: "#251d19" },
  ],
};

// Read the local preference before the first paint, including on account pages.
const applyAppearance = `try{var theme=localStorage.getItem("playground-theme");if(theme==="light"||theme==="dark")document.documentElement.dataset.theme=theme}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: applyAppearance }} />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        {children}
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
