import type {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // Dev only: lets a phone on the home network open `next dev` by the
  // Mac's local address and still load the page's JavaScript (Next.js
  // blocks dev assets for any origin but localhost). Has no effect on the
  // production build. Update it if the router gives the Mac a new address.
  allowedDevOrigins: ['192.168.1.102']
};

export default withNextIntl(nextConfig);
