import "./globals.css";
import Script from "next/script";
import GlobalWrapper from "@/components/auth/GlobalWrapper";
import { Inter } from "next/font/google";
import { AppProvider } from "@/components/auth/providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "HIS - AI Agency & Technology",
  description:
    "Modern AI agency & technology company website built with Next.js.",
  keywords: [
    "AI",
    "Artificial Intelligence",
    "Tech Agency",
    "Web Design",
    "Next.js",
    "Technology Company",
  ],
  authors: [{ name: "Awaiken", url: "https://awaiken.com" }],
  creator: "Awaiken",
  publisher: "HIS",
  metadataBase: new URL("https://www.HIS.com"),
  openGraph: {
    title: "HIS - AI Agency & Technology",
    description: "Modern AI & tech company site built with Next.js.",
    url: "https://www.HIS.com",
    siteName: "HIS",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "HIS AI Technology Website",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "HIS - AI Agency & Technology",
    description: "Modern AI & tech company website built with Next.js.",
    images: ["/images/og-image.jpg"],
    creator: "@yourTwitterHandle",
  },
  icons: {
    icon: "/images/logo.png",
    shortcut: "/images/logo.png",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={inter.className}>
        <Script id="marker-io" strategy="afterInteractive">
          {`
            window.markerConfig = {
              project: '6afbe7ff1a683bb2047d433e',
              source: 'snippet'
            };
            !function(e,r,a){if(!e.__Marker){e.__Marker={};var t=[],n={__cs:t};["show","hide","isVisible","capture","cancelCapture","unload","reload","isExtensionInstalled","setReporter","clearReporter","setCustomData","on","off"].forEach(function(e){n[e]=function(){var r=Array.prototype.slice.call(arguments);r.unshift(e),t.push(r)}}),e.Marker=n;var s=r.createElement("script");s.async=1,s.src="https://edge.marker.io/latest/shim.js";var i=r.getElementsByTagName("script")[0];i.parentNode.insertBefore(s,i)}}(window, document);
          `}
        </Script>
        <AppProvider>
          <GlobalWrapper>
            {/* <SiteShell> */}
            {children}
            {/* </SiteShell> */}
          </GlobalWrapper>
        </AppProvider>
      </body>
    </html>
  );
}
