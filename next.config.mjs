/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://127.0.0.1:5000/api/:path*',
      },
      {
        source: '/complaints/:path*',
        destination: 'http://127.0.0.1:5000/api/complaints/:path*',
      },
      {
        source: '/complaints',
        destination: 'http://127.0.0.1:5000/api/complaints',
      },
      {
        source: '/accounts/:path*',
        destination: 'http://127.0.0.1:5000/api/accounts/:path*',
      },
      {
        source: '/alerts/:path*',
        destination: 'http://127.0.0.1:5000/api/alerts/:path*',
      },
    ];
  },
};

export default nextConfig;
