import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { getOptimizedImageUrl } from '@/lib/imageOptimization';
import SaleBadge from './SaleBadge';

interface MobileProductGalleryProps {
  images: string[];
  alt: string;
  onSale?: boolean;
  onActiveImage: (index: number) => void;
  onOpenImage: (index: number) => void;
}

const MobileProductGallery = ({ images, alt, onSale, onActiveImage, onOpenImage }: MobileProductGalleryProps) => {
  const galleryRef = useRef<HTMLDivElement>(null);
  const imageKey = images.join('\n');

  useEffect(() => {
    const gallery = galleryRef.current;
    if (!gallery) return;
    const visibility = new Map<Element, number>();
    const observer = new IntersectionObserver(entries => {
      if (!gallery.getClientRects().length) return;
      entries.forEach(entry => visibility.set(entry.target, entry.intersectionRatio));
      const mostVisible = [...visibility.entries()].sort((a, b) => b[1] - a[1])[0];
      if (mostVisible && mostVisible[1] > 0) {
        const index = Number(mostVisible[0].getAttribute('data-image-index'));
        onActiveImage(index);
      }
    }, { root: gallery.closest('[data-product-viewer]'), rootMargin: '-112px 0px -88px 0px', threshold: [0, 0.25, 0.5, 0.75, 1] });
    gallery.querySelectorAll('[data-image-index]').forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, [imageKey, onActiveImage]);

  return (
    <div ref={galleryRef} className="flex flex-col gap-2 px-1 md:hidden" aria-label="Fotos de la prenda">
      {images.map((image, index) => (
        <Button
          key={`${index}-${image}`}
          variant="ghost"
          className="relative block h-auto w-full shrink-0 overflow-hidden rounded-none p-0 hover:bg-transparent"
          data-image-index={index}
          aria-label={`Ampliar foto ${index + 1}`}
          onClick={() => onOpenImage(index)}
        >
          {index === 0 && onSale && <SaleBadge />}
          <img
            src={getOptimizedImageUrl(image, { width: 800, quality: 85 })}
            alt={`${alt} · Foto ${index + 1}`}
            className="block aspect-[9/16] w-full object-contain"
            loading={index === 0 ? 'eager' : 'lazy'}
            decoding="async"
          />
        </Button>
      ))}
    </div>
  );
};

export default MobileProductGallery;