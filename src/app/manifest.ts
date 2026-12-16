import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

/** Values from the logo kit's site.webmanifest; icons live in /brand. */
export default function manifest(): MetadataRoute.Manifest {
    return {
        name: siteConfig.name,
        short_name: "~/daniel",
        start_url: "/",
        display: "standalone",
        theme_color: "#0B1426",
        background_color: "#0B1426",
        icons: [
            { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
            { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
        ],
    };
}
