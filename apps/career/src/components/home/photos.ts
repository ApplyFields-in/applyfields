/**
 * Home page photos: real photos from Unsplash (Unsplash License: free to use, no credit needed; no model
 * releases, so never put a name or a quote next to them). Self-hosted in public/home/, resized to 1000px.
 * Sources: unsplash.com/photos/ YPyL2lt9eRM (doctor), YkRpDEdkkRY (health-worker), Tlyteh1470o (engineers),
 * Aer7d4SH12g (police), 4x4eyP2mMAY (developer), ueUYcRPXnXw (office), HcwPsiKdblk (stage-school),
 * SPO0ST4nVbY (stage-college), FCHlYvR5gJI (stage-working).
 */
export interface HomePhoto {
  src: string;
  /** CSS object-position, so the face stays in frame when cropped */
  position: string;
}

export const HERO_PHOTOS: HomePhoto[] = [
  { src: '/home/doctor.webp', position: '50% 30%' },
  { src: '/home/engineers.webp', position: '50% 40%' },
  { src: '/home/police.webp', position: '50% 20%' },
  { src: '/home/developer.webp', position: '50% 40%' },
  { src: '/home/health-worker.webp', position: '50% 35%' },
];
