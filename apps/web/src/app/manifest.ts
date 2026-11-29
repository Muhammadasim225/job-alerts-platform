import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LastBell Pakistan",
    short_name: "LastBell",
    description:
      "Pakistan government job & admission alerts with official apply links and deadline reminders.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf8ff",
    theme_color: "#004465",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
