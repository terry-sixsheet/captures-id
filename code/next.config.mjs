/** @type {import('next').NextConfig} */
// NEXT_DIST_DIR lets a test build run next to the dev server without sharing .next
// devIndicators off: the dev-only "N" button sat on the first tab of the bottom bar on phones
// security headers (15 Nov 2026): no framing by other sites, no type guessing, no full address sent to other sites
const security = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
];
const nextConfig = {
  reactStrictMode: true, devIndicators: false, distDir: process.env.NEXT_DIST_DIR || '.next',
  async headers() { return [{ source: '/:path*', headers: security }]; },
};
export default nextConfig;
