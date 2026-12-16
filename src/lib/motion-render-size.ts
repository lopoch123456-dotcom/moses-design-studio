/** Sandboxed previews cannot inspect their embedding page's CSS transform. */
export function sendMotionRenderSize(frame: HTMLIFrameElement | null, slug: string) {
  if (!frame || !["liquid-glass-navigation", "optical-glass-cards", "multi-cursor-builder", "shader-flood", "particle-texture-trio", "gradient-ring-cards", "matcha-powder-reveal"].includes(slug)) return;
  const { width, height } = frame.getBoundingClientRect();
  frame.contentWindow?.postMessage({ type: "msd-render-size", slug, width, height }, "*");
}
