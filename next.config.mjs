// GITHUB_PAGES=1 時輸出成純靜態檔，放在 https://<帳號>.github.io/gary-site/ 底下
// STATIC_EXPORT=1 時也輸出純靜態檔，但放在自己網域的根目錄（搬家後用）
const pages = process.env.GITHUB_PAGES === "1";
const exportStatic = pages || process.env.STATIC_EXPORT === "1";
const basePath = pages ? "/gary-site" : "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  ...(exportStatic && { output: "export", basePath, trailingSlash: true, images: { unoptimized: true } }),
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
