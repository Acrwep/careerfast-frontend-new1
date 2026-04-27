export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin-dashboard', '/admin-profile', '/all-candidates'],
    },
    sitemap: 'https://careerfast.in/sitemap.xml',
  };
}
