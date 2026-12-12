/**
 * Image Manifest
 * 
 * Central registry of all images used in the portfolio with:
 * - Dimensions for aspect ratio calculation
 * - Low-quality image placeholders (LQIP) as base64 data URLs
 * - Lazy loading configuration
 * - Priority hints for critical images
 * 
 * Note: Base64 blur placeholders are tiny (< 1KB each) for fast inline loading
 */

export interface ImageMetadata {
  src: string;
  width: number;
  height: number;
  alt: string;
  blurDataURL?: string;
  priority?: boolean;
  lazy?: boolean;
}

/**
 * Generate a simple blur data URL placeholder
 * This is a minimal SVG placeholder - replace with actual base64 images for production
 */
function generateBlurPlaceholder(color: string = "#f0f0f0"): string {
  const svg = `<svg width="40" height="40" xmlns="http://www.w3.org/2000/svg"><rect width="40" height="40" fill="${color}"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/**
 * Portfolio Images Registry
 */
export const images = {
  // Hero & Identity
  portrait: {
    src: "/images/pritam-portrait.jpg",
    width: 400,
    height: 400,
    alt: "Pritam Chaurasiya - Full Stack Developer",
    blurDataURL: generateBlurPlaceholder("#D9CAB3"),
    priority: true,
    lazy: false,
  } as ImageMetadata,

  // Open Graph
  ogCover: {
    src: "/images/og-cover.svg",
    width: 1200,
    height: 630,
    alt: "Pritam Chaurasiya Portfolio Cover",
    priority: false,
    lazy: true,
  } as ImageMetadata,

  // Projects
  learningHubPreview: {
    src: "/images/learninghub-preview.svg",
    width: 800,
    height: 600,
    alt: "LearningHub Platform Preview",
    blurDataURL: generateBlurPlaceholder("#E8E5E0"),
    lazy: true,
  } as ImageMetadata,

  backendArchitecture: {
    src: "/images/backend-architecture.svg",
    width: 1000,
    height: 600,
    alt: "Backend Architecture Diagram",
    blurDataURL: generateBlurPlaceholder("#F5F3EE"),
    lazy: true,
  } as ImageMetadata,

  portfolioSystem: {
    src: "/images/portfolio-system.svg",
    width: 900,
    height: 500,
    alt: "Portfolio System Architecture",
    blurDataURL: generateBlurPlaceholder("#FAF9F6"),
    lazy: true,
  } as ImageMetadata,

  arcadePreview: {
    src: "/images/arcade-cli-preview.svg",
    width: 700,
    height: 400,
    alt: "Interactive Games Arcade & CLI Preview",
    blurDataURL: generateBlurPlaceholder("#F0EDE8"),
    lazy: true,
  } as ImageMetadata,

  // Intro Parallax Scene Images (lazy load these)
  intro: {
    desksDeep: {
      src: "/intro/desks-deep.webp",
      width: 1920,
      height: 400,
      alt: "",
      blurDataURL: generateBlurPlaceholder("#E5E2DD"),
      lazy: true,
    } as ImageMetadata,
    
    desksMid: {
      src: "/intro/desks-mid.webp",
      width: 1920,
      height: 300,
      alt: "",
      blurDataURL: generateBlurPlaceholder("#DDD9D3"),
      lazy: true,
    } as ImageMetadata,
    
    desksNear: {
      src: "/intro/desks-near.webp",
      width: 1920,
      height: 350,
      alt: "",
      blurDataURL: generateBlurPlaceholder("#D5D1CB"),
      lazy: true,
    } as ImageMetadata,
    
    foregroundProps: {
      src: "/intro/foreground-props.webp",
      width: 800,
      height: 400,
      alt: "",
      blurDataURL: generateBlurPlaceholder("#CDC9C3"),
      lazy: true,
    } as ImageMetadata,
  },
} as const;

/**
 * Get image metadata by key
 */
export function getImage(key: keyof typeof images): ImageMetadata {
  return images[key] as ImageMetadata;
}

/**
 * Check if image exists in manifest
 */
export function hasImage(key: string): boolean {
  return key in images;
}

/**
 * Get all images for preloading/prefetching
 */
export function getAllImages(): ImageMetadata[] {
  const allImages: ImageMetadata[] = [];
  
  Object.entries(images).forEach(([key, value]) => {
    if (key === "intro") {
      // Handle nested intro images
      Object.values(value).forEach((img) => {
        allImages.push(img as ImageMetadata);
      });
    } else {
      allImages.push(value as ImageMetadata);
    }
  });
  
  return allImages;
}

/**
 * Get priority images for preloading
 */
export function getPriorityImages(): ImageMetadata[] {
  return getAllImages().filter((img) => img.priority);
}

/**
 * Get images for lazy loading
 */
export function getLazyImages(): ImageMetadata[] {
  return getAllImages().filter((img) => img.lazy !== false && !img.priority);
}
