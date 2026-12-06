const productDocs = '/fa/profile/1?tab=documents&project=learnopen-software&space=product';
// Retired documentation URLs resolve to the canonical native document space.
const legacyDocPages = {
  'architecture':'architecture',
  'roadmap':'roadmap',
  'product/mission':'mission',
  'product/strategy':'overview',
  'product/decisions':'roadmap',
  'knowledge/unified-knowledge':'knowledge',
  'knowledge/learning-paths':'learning-journey',
  'community/social-learning':'communities',
  'community/governance':'architecture',
  'engineering/data-and-auth':'architecture',
  'resources/changelog':'roadmap',
};
const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  serverExternalPackages: ['sharp','postgres'],
  outputFileTracingIncludes:{'/api/*':['./server/pdf-worker.mjs','./server/errors.mjs','./node_modules/pdf-lib/**/*','./node_modules/@pdf-lib/**/*','./node_modules/pako/**/*','./node_modules/tslib/**/*']},
  async redirects() {
    return [
      ...Object.entries(legacyDocPages).map(([path,doc])=>({
        source:'/docs/'+path,
        destination:productDocs+'&doc='+doc,
        permanent:true,
      })),
      {source:'/docs/:path*',destination:productDocs,permanent:true},
    ];
  },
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

export default nextConfig;
