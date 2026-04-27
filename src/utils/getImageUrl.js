export const getImageUrl = (url) => {
  if (!url || url === "undefined" || url === "null") return null;
  
  // Handle Next.js static image imports/Modules which are objects
  if (typeof url === 'object') {
    if (url.default) return getImageUrl(url.default);
    if (url.src) return url.src;
    return url; // fallback for other objects (though this might still cause React errors if rendered)
  }
  
  if (typeof url !== 'string') return url;
  
  // Return if it's already a full URL or a Next.js static media path
  if (
    url.startsWith('http') || 
    url.startsWith('data:') || 
    url.startsWith('/_next/') || 
    url.startsWith('static/') ||
    // Common image extensions and we assume they are local if they don't have http
    (url.startsWith('/') && (url.endsWith('.svg') || url.endsWith('.png') || url.endsWith('.jpg') || url.endsWith('.jpeg') || url.endsWith('.webp') || url.endsWith('.gif')))
  ) {
    return url;
  }
  
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.careerfast.com';
  // If it's just a filename or a path that doesn't look like a local asset, prepend API URL
  const cleanUrl = url.startsWith('/') ? url : `/${url}`;
  return `${baseUrl}${cleanUrl}`;
};
