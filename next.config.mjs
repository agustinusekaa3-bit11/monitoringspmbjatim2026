/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "spmbjatim.net"
      }
    ]
  }
};

export default nextConfig;