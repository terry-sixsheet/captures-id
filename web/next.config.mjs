/** @type {import('next').NextConfig} */
// NEXT_DIST_DIR lets a test build run next to the dev server without sharing .next
// devIndicators off: the dev-only "N" button sat on the first tab of the bottom bar on phones
const nextConfig = { reactStrictMode: true, devIndicators: false, distDir: process.env.NEXT_DIST_DIR || '.next' };
export default nextConfig;
