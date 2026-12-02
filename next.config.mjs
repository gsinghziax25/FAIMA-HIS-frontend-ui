/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ["retract-sacred-declared.ngrok-free.dev"],
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "faimahis.blob.core.windows.net",
      },
      {
        protocol: "https",
        hostname: "faimahis.blob.core.windows.net",
        pathname: "/providerimages/**",
      },
    ],
  },
};

export default nextConfig;
