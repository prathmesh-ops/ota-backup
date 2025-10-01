/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    domains: [
      'via.placeholder.com',
      'ota-dev-storage.s3.us-east-1.amazonaws.com',
      'cloudinary-marketing-res.cloudinary.com',
      'joeferry.com',
      'plus.unsplash.com',
      '1000logos.net',
      'images.remotePatterns',
      'picsum.photos',
      'example.com',
      'new.profile.com',
      'stream.mux.com',
      'images.unsplash.com',
      'ota-production-storage.s3.us-east-1.amazonaws.com',
      'ota-staging-storage.s3.us-east-1.amazonaws.com',
      '*'
      // Add other domains if you have more image sources
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.mux.com",
      },
    ],
  },
  webpack(config, options) {
    // Add rule to handle SVG as React components
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'],  // Use @svgr/webpack for SVG to React component conversion
    });
    return config;
  },
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
};

module.exports = nextConfig;
