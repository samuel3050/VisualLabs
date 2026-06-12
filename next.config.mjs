import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
      {
        protocol: "https",
        hostname: "cdn.shopify.com",
      },
      {
        protocol: "https",
        hostname: "gelato-api-live.s3.eu-west-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "**.gelato.com",
      },
    ],
  },
};

export default withNextIntl(nextConfig);
