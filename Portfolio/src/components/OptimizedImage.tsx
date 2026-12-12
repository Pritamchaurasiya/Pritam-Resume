"use client";

import Image, { ImageProps } from "next/image";
import { useState, useEffect } from "react";

interface OptimizedImageProps extends Omit<ImageProps, "placeholder" | "blurDataURL"> {
  blurDataURL?: string;
  /**
   * Enable lazy loading with IntersectionObserver
   * @default true for images below the fold
   */
  lazy?: boolean;
  /**
   * Fade-in animation duration in ms
   * @default 300
   */
  fadeDuration?: number;
}

/**
 * OptimizedImage Component
 * 
 * Custom image component optimized for static export with:
 * - Blur-up placeholder effect
 * - Lazy loading with IntersectionObserver
 * - Smooth fade-in transitions
 * - Proper loading states
 * - Fallback handling
 * 
 * Compatible with Next.js static export (unoptimized: true)
 */
export function OptimizedImage({
  src,
  alt,
  blurDataURL,
  lazy = true,
  fadeDuration = 300,
  className = "",
  priority = false,
  onLoad,
  ...props
}: OptimizedImageProps) {
  const isEager = !lazy || Boolean(priority);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(isEager);
  const [hasError, setHasError] = useState(false);
  const shouldRender = isEager || isInView;

  useEffect(() => {
    if (isEager) {
      return;
    }

    // Use IntersectionObserver for lazy loading
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        });
      },
      {
        rootMargin: "50px", // Start loading 50px before entering viewport
      }
    );

    const imageElement = document.getElementById(`img-${src}`);
    if (imageElement) {
      observer.observe(imageElement);
    }

    return () => {
      observer.disconnect();
    };
  }, [src, isEager]);

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    setIsLoaded(true);
    if (onLoad) {
      onLoad(e);
    }
  };

  const handleError = () => {
    setHasError(true);
    console.warn(`Failed to load image: ${src}`);
  };

  // Error fallback
  if (hasError) {
    return (
      <div
        className={`flex items-center justify-center bg-[var(--surface-muted)] ${className}`}
        style={{ aspectRatio: props.width && props.height ? `${props.width}/${props.height}` : undefined }}
        role="img"
        aria-label={alt || "Image failed to load"}
      >
        <svg
          className="h-12 w-12 text-[var(--text-secondary)] opacity-30"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      id={`img-${src}`}
      className={`relative overflow-hidden ${className}`}
      style={{ background: blurDataURL ? `url(${blurDataURL})` : "var(--surface-muted)" }}
    >
      {shouldRender && (
        <Image
          src={src}
          alt={alt}
          className={`transition-opacity duration-${fadeDuration} ${
            isLoaded ? "opacity-100" : "opacity-0"
          }`}
          loading={priority ? "eager" : "lazy"}
          priority={priority}
          onLoad={handleLoad}
          onError={handleError}
          {...props}
        />
      )}
      
      {/* Blur placeholder overlay */}
      {blurDataURL && !isLoaded && shouldRender && (
        <div
          className="absolute inset-0 bg-cover bg-center blur-sm"
          style={{ backgroundImage: `url(${blurDataURL})` }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
