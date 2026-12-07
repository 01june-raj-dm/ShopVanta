/**
 * Returns true when an image URL is local or matches Next.js remotePatterns
 * so <Image> can optimize it safely without throwing on arbitrary URLs.
 */
export function isOptimizableImageSrc(src: string): boolean {
  if (!src) return false;
  if (src.startsWith("/")) return true;
  try {
    const parsed = new URL(src);
    if (parsed.protocol !== "https:") return false;
    return (
      parsed.hostname.endsWith(".supabase.co") ||
      parsed.hostname === "images.unsplash.com"
    );
  } catch {
    return false;
  }
}
