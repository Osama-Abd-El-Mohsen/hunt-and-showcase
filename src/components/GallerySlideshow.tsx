import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';

interface GallerySlideshowProps {
  images: string[];
  projectTitle: string;
}

const getGalleryOptimizedUrl = (src: string, width: number, quality: number): string => {
  try {
    const url = new URL(src);

    // Unsplash / Imgix style parameters
    if (url.hostname.includes('unsplash.com') || url.hostname.includes('imgix.net')) {
      url.searchParams.set('auto', 'format');
      url.searchParams.set('fit', 'max');
      url.searchParams.set('w', String(width));
      url.searchParams.set('q', String(quality));
      return url.toString();
    }

    // Supabase storage supports on-the-fly transform via render/image endpoint.
    if (url.pathname.includes('/storage/v1/object/public/')) {
      url.pathname = url.pathname.replace('/storage/v1/object/public/', '/storage/v1/render/image/public/');
      url.searchParams.set('width', String(width));
      url.searchParams.set('quality', String(quality));
      return url.toString();
    }

    return src;
  } catch {
    return src;
  }
};

const GallerySlideshow: React.FC<GallerySlideshowProps> = ({ images, projectTitle }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalIndex, setModalIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const optimizedThumbImages = useMemo(
    () => images.map((image) => getGalleryOptimizedUrl(image, 240, 40)),
    [images]
  );

  const optimizedCurrentImage = useMemo(
    () => getGalleryOptimizedUrl(images[currentIndex], 1280, 78),
    [currentIndex, images]
  );

  const optimizedModalImage = useMemo(
    () => getGalleryOptimizedUrl(images[modalIndex], 1920, 88),
    [modalIndex, images]
  );

  const next = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const prev = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const openModal = (index: number) => {
    setModalIndex(index);
    setIsModalOpen(true);
  };

  const modalNext = () => {
    setModalIndex((prev) => (prev + 1) % images.length);
  };

  const modalPrev = () => {
    setModalIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  useEffect(() => {
    if (images.length <= 1 || isModalOpen) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (isHovered) return;
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 3400);

    return () => window.clearInterval(timer);
  }, [images.length, isModalOpen, isHovered]);

  useEffect(() => {
    if (images.length <= 1) return;
    const nextIndex = (currentIndex + 1) % images.length;
    const preload = new Image();
    preload.src = getGalleryOptimizedUrl(images[nextIndex], 1280, 78);
  }, [currentIndex, images.length, images]);

  if (images.length === 0) return null;

  return (
    <>
      {/* Main Slideshow */}
      <div className="relative mx-auto w-full max-w-5xl" onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
        {/* Persistent counter to ensure visibility even if inner layers overlap */}
        <div className="absolute top-4 right-4 z-30 bg-background/95 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium text-foreground shadow-md">
          {currentIndex + 1} / {images.length}
        </div>
        <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-card/80 px-4 py-3 backdrop-blur-sm">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">Project Media</p>
            <p className="text-xs text-muted-foreground mt-1">Selected visuals and progress shots</p>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-card shadow-[0_20px_60px_rgba(0,0,0,0.08)] cursor-pointer" onClick={() => openModal(currentIndex)}>
          <img
            src={optimizedCurrentImage}
            alt={`${projectTitle} screenshot ${currentIndex + 1}`}
            className="w-full aspect-[16/10] max-h-[70vh] object-cover transition-transform duration-500 hover:scale-[1.01]"
            loading={currentIndex === 0 ? 'eager' : 'lazy'}
            decoding="async"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/30 via-transparent to-transparent" />
          {/* Counter (main slideshow) */}
          <div className="absolute bottom-4 right-4 z-20 bg-background/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium text-foreground shadow-md">
            {currentIndex + 1} / {images.length}
          </div>
        </div>

        {/* Navigation Arrows */}
        {images.length > 1 && (
          <>
            <Button
              variant="secondary"
              size="icon"
              className="absolute left-3 top-[56%] -translate-y-1/2 rounded-full bg-background/85 backdrop-blur-sm hover:bg-background shadow-lg"
              onClick={(e) => { e.stopPropagation(); prev(); }}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              className="absolute right-3 top-[56%] -translate-y-1/2 rounded-full bg-background/85 backdrop-blur-sm hover:bg-background shadow-lg"
              onClick={(e) => { e.stopPropagation(); next(); }}
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </>
        )}

        {/* Progress Dots */}
        {images.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 rounded-full border border-border/70 bg-background/80 px-3 py-2 backdrop-blur-md shadow-lg">
            {images.map((_, index) => (
              <button
                key={index}
                onClick={(e) => { e.stopPropagation(); setCurrentIndex(index); }}
                className={`h-2 rounded-full transition-all ${
                  index === currentIndex
                    ? 'bg-primary w-8'
                    : 'bg-foreground/25 hover:bg-foreground/45 w-2.5'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="mt-4 grid grid-cols-4 gap-2 overflow-x-auto pb-1 sm:grid-cols-5 lg:grid-cols-6 max-w-5xl mx-auto">
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`relative aspect-[4/3] rounded-xl overflow-hidden transition-all border ${
                index === currentIndex
                  ? 'border-primary ring-2 ring-primary ring-offset-2 ring-offset-background'
                  : 'border-border/70 opacity-65 hover:opacity-100 hover:border-primary/30'
              }`}
            >
              <img
                src={optimizedThumbImages[index]}
                alt={`Thumbnail ${index + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 bg-background/95 backdrop-blur-sm">
          <div className="relative w-full h-full flex items-center justify-center p-4">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 z-10"
              onClick={() => setIsModalOpen(false)}
            >
              <X className="h-6 w-6" />
            </Button>

            <img
              src={optimizedModalImage}
              alt={`${projectTitle} screenshot ${modalIndex + 1}`}
              className="max-w-full max-h-[85vh] object-contain rounded-lg"
              loading="eager"
              decoding="async"
            />

            {images.length > 1 && (
              <>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full"
                  onClick={modalPrev}
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full"
                  onClick={modalNext}
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </>
            )}

            {/* Counter */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 bg-background/90 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium text-foreground shadow-md">
              {modalIndex + 1} / {images.length}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default GallerySlideshow;
