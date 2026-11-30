// Cloudinary can resize and compress a picture by adding settings to its address.
// f_auto picks the best format, q_auto the best quality, w_ the width in pixels.
export function optimizeImage(url: string, width: number): string {
  const marker = '/image/upload/';
  const index = url.indexOf(marker);
  if (index === -1 || !url.startsWith('https://res.cloudinary.com/')) return url;
  const start = index + marker.length;
  return `${url.slice(0, start)}f_auto,q_auto,w_${width}/${url.slice(start)}`;
}

// A 1200x630 JPG for link previews (Facebook, LinkedIn, X ...). They read JPG best, so no f_auto.
export function socialImage(url: string): string {
  const marker = '/image/upload/';
  const index = url.indexOf(marker);
  if (index === -1 || !url.startsWith('https://res.cloudinary.com/')) return url;
  const start = index + marker.length;
  return `${url.slice(0, start)}c_fill,g_auto,w_1200,h_630,f_jpg,q_auto/${url.slice(start)}`;
}
