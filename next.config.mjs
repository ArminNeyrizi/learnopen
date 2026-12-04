import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();
const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  serverExternalPackages: ['sharp','postgres'],
  outputFileTracingIncludes:{'/api/*':['./server/pdf-worker.mjs','./server/errors.mjs','./node_modules/pdf-lib/**/*','./node_modules/@pdf-lib/**/*','./node_modules/pako/**/*','./node_modules/tslib/**/*']},
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
    ];
  },
};

export default withMDX(nextConfig);
