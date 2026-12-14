import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

/** Production only: block every request that is not our own files.
 *  It also stops the tracking beacon the host adds to the page.
 *  Development keeps running: Vite needs inline scripts and its socket. */
function contentPolicy(): Plugin {
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    "worker-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join("; ");

  return {
    name: "velora-content-policy",
    apply: "build",
    transformIndexHtml(html) {
      return html.replace(
        "<head>",
        `<head>\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`,
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), contentPolicy()],
  server: {
    // The chat preview host, passed per process. Never a hard-coded list.
    allowedHosts: process.env.VELORA_PREVIEW_HOST ? [process.env.VELORA_PREVIEW_HOST] : [],
  },
  build: {
    outDir: "dist",
    sourcemap: false,
  },
});
