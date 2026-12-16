import type { Metadata, Viewport } from "next";
import { Geist, Hedvig_Letters_Serif } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { ogImages, siteConfig } from "@/lib/site";

// Studio's two faces. The variables land on <html>, the same element the
// tokens are declared on, so --font-display and --font-body resolve to them.
const hedvig = Hedvig_Letters_Serif({
    variable: "--font-hedvig",
    subsets: ["latin"],
    axes: ["opsz"],
    display: "swap",
});

const geist = Geist({
    variable: "--font-geist",
    subsets: ["latin"],
    display: "swap",
});

export const metadata: Metadata = {
    // Makes every relative URL below (and in child pages) resolve to an
    // absolute one, which Open Graph and canonical tags both require.
    metadataBase: new URL(siteConfig.url),
    title: {
        default: `${siteConfig.name} — ${siteConfig.jobTitle}`,
        template: `%s — ${siteConfig.name}`,
    },
    description: siteConfig.description,
    applicationName: siteConfig.name,
    authors: [{ name: siteConfig.name, url: siteConfig.url }],
    creator: siteConfig.name,
    publisher: siteConfig.name,
    keywords: [
        "Daniel Udechukwu",
        "full-stack engineer",
        "software engineer Nigeria",
        "React developer",
        "Next.js developer",
        "TypeScript",
        "FastAPI",
        "web developer Abuja",
        "portfolio",
    ],
    alternates: {
        canonical: "/",
    },
    openGraph: {
        type: "website",
        locale: siteConfig.locale,
        url: siteConfig.url,
        siteName: siteConfig.name,
        title: `${siteConfig.name} — ${siteConfig.jobTitle}`,
        description: siteConfig.description,
        images: ogImages,
    },
    twitter: {
        card: "summary_large_image",
        title: `${siteConfig.name} — ${siteConfig.jobTitle}`,
        description: siteConfig.shortDescription,
        images: ogImages,
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
        },
    },
    category: "technology",
};

export const viewport: Viewport = {
    // The paper colour of each theme as hex: browser chrome cannot read CSS
    // variables. Light oklch(97.2% 0.006 215), dark oklch(17% 0.025 245).
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#f1f7f8" },
        { media: "(prefers-color-scheme: dark)", color: "#06101a" },
    ],
    colorScheme: "light dark",
};

// Runs before first paint: the saved theme, else the system's, so a dark-mode
// visitor never sees a light flash. Also marks scripting as on ("js"), which
// lets CSS hide what it is about to animate: with scripting off every guide
// is simply drawn.
const themeScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}d.dataset.theme=t}catch(e){d.dataset.theme='light'}})()`;

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            className={`${hedvig.variable} ${geist.variable}`}
            // The inline script below sets data-theme and "js" before hydration.
            suppressHydrationWarning
        >
            <head>
                {/* Warm up the icon CDN used by the skills grid. */}
                <link rel="preconnect" href="https://cdn.simpleicons.org" />
                <script dangerouslySetInnerHTML={{ __html: themeScript }} />
            </head>
            <body className="min-h-dvh flex flex-col">
                <a href="#main" className="skip">
                    Skip to content
                </a>
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
