/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: '/admin/:path*',
        headers: [
          { key: 'Cache-Control', value: 'no-store, must-revalidate' },
        ],
      },
      {
        source: '/stk-w1uf09ukqs.html',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate, max-age=0' },
          { key: 'Pragma', value: 'no-cache' },
          { key: 'Expires', value: '0' },
        ],
      },
    ];
  },
  async redirects() {
    const redirects = [
      {
        source: '/blog/1792158851271',
        destination: '/blog/phra-somdej-bang-khun-phrom-authentication-guide',
        permanent: true,
      },
      {
        source: '/product/2505',
        destination: '/product/phra-shiva-ajarn-chuea-wat-saphan-sung-2505',
        permanent: true,
      },
      {
        source: '/product/2',
        destination: '/product/look-om-jindamani-luang-pho-thong-yu-wat-tha-sao',
        permanent: true,
      },
      // Sold items still linked from two articles: send readers to the matching category.
      {
        source: '/product/khun-paen-puttha-kwak-lp-tae-2503',
        destination: '/shop/phra-khun-phaen',
        permanent: false,
      },
      ...[
        'rian-luang-pho-sothorn-itipiso-8-directions-be2553',
        'rian-luang-pho-sothorn-somdet-phra-nayan-be-2540-copper',
        'rian-phra-phuttha-sothorn-yant-ha-wat-sothorn-2536-copper',
      ].map((slug) => ({
        source: `/product/${slug}`,
        destination: '/shop/rian-phra-phut',
        permanent: false,
      })),
    ];
    // The Thai pages under /th mirror the same addresses.
    return redirects.flatMap((r) => [
      r,
      { ...r, source: `/th${r.source}`, destination: `/th${r.destination}` },
    ]);
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      // WooCommerce origin
      { protocol: 'https', hostname: 'amulets-dansiam.com' },
      // Supabase Storage
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: '*.supabase.in' },
      // Cloudflare R2
      { protocol: 'https', hostname: 'pub-37c44db5189443e5945025e6f5b8855f.r2.dev' },
      // Custom R2 domain (when configured)
      { protocol: 'https', hostname: 'img.dansiamamulets.com' },
      // Common image CDNs
      { protocol: 'https', hostname: '*.cloudinary.com' },
      { protocol: 'https', hostname: '*.imgix.net' },
    ],
    // Cache images for 1 week
    minimumCacheTTL: 60 * 60 * 24 * 7,
  },
  // Strip X-Powered-By header
  poweredByHeader: false,
  // Strict React mode
  reactStrictMode: true,
  // Compress output
  compress: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Redirect /product/slug/ → /product/slug (prevents duplicate URL indexing)
  trailingSlash: false,
  // Disable client-side router cache for dynamic pages (admin always gets fresh data)
  experimental: {
    staleTimes: {
      dynamic: 0,
    },
    serverComponentsExternalPackages: ['sharp', 'onnxruntime-node', '@xenova/transformers'],
    outputFileTracingIncludes: {
      '/api/label-pdf/[id]': ['./app/api/label-pdf/[id]/fonts/**'],
    },
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      'sharp$': false,
      'onnxruntime-node$': false,
    };
    
    config.module.rules.push({
      test: /@imgly[\\/]background-removal/,
      parser: {
        javascript: {
          url: false, // Prevents Webpack from bundling new URL("ort.node.min.mjs", import.meta.url)
        }
      }
    });
    
    return config;
  },
};

module.exports = nextConfig;
