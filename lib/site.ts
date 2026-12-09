export const siteUrl = 'https://ignidi.com';
export const siteDescription = 'Studio digital di Bekasi yang memakai AI untuk membantu mempercepat website, otomasi, dan konten bisnis, dengan tinjauan akhir tim Ignidi.';

export const socialMetadata = {
  title: 'Ignidi Labs — Nyalakan ide. Gerakkan bisnismu.',
  description: siteDescription,
  siteName: 'Ignidi Labs',
  locale: 'id_ID',
  type: 'website' as const,
  images: [{ url: '/ignidi-labs.jpeg', alt: 'Ignidi Labs' }],
};

export const twitterMetadata = {
  card: 'summary_large_image' as const,
  title: socialMetadata.title,
  description: socialMetadata.description,
  images: socialMetadata.images,
};
