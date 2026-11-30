import { RefObject, useEffect, useState } from 'react';
import { Check, Plus, MessageCircle } from 'lucide-react';
import { Product } from '@/hooks/useProducts';
import { useInterestCart } from '@/contexts/InterestCartContext';
import { productName, productPanelVisible } from '@/lib/interestCart';
import { getBrandDisplayName } from '@/lib/brandUtils';
import { Button } from './ui/button';

const ProductInterestPanel = ({ product, scrollRef, whatsappUrl }: { product: Product; scrollRef: RefObject<HTMLDivElement>; whatsappUrl: string }) => {
  const { items, add, setOpen } = useInterestCart();
  const selected = items.some(item => item.id === product.id);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    setVisible(true);
    const container = scrollRef.current;
    if (!container) return;
    let anchor = container.scrollTop;
    const onScroll = () => {
      const current = container.scrollTop;
      if (Math.abs(current - anchor) < 6 && current > 20) return;
      const previousScroll = anchor;
      setVisible(previous => productPanelVisible(previousScroll, current, previous));
      anchor = current;
    };
    container.addEventListener('scroll', onScroll, { passive: true });
    return () => container.removeEventListener('scroll', onScroll);
  }, [product.id, scrollRef]);
  return (
    <section aria-label="Nombre y selección de la prenda" data-visible={visible} className={`fixed inset-x-0 bottom-0 z-[110] border-t border-border bg-background px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] transition-transform duration-200 motion-reduce:transition-none md:translate-y-0 ${visible ? 'translate-y-0' : 'translate-y-full pointer-events-none md:pointer-events-auto'}`}>
      <div className="mx-auto max-w-lg">
        <p className="text-[10px] uppercase text-muted-foreground">{product.brand ? getBrandDisplayName(product.brand) : product.category === 'outfits' ? 'Inspírate' : 'La Loggia'}</p>
        <h2 className="mt-1 break-words text-sm font-normal leading-snug">{productName(product)}</h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Button variant="outline" className="h-auto min-h-10 whitespace-normal rounded-none text-xs" onClick={() => selected ? setOpen(true) : add(product)}>
            {selected ? <Check /> : <Plus />}{selected ? 'Ver carrito' : 'Añadir al carrito'}
          </Button>
          <Button variant="outline" asChild className="h-auto min-h-10 whitespace-normal rounded-none text-xs"><a href={whatsappUrl} target="_blank" rel="noopener noreferrer"><MessageCircle />Preguntar</a></Button>
        </div>
      </div>
    </section>
  );
};
export default ProductInterestPanel;