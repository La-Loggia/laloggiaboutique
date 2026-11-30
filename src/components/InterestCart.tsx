import { ShoppingBag, Trash2, MessageCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useInterestCart } from '@/contexts/InterestCartContext';
import { productName, interestMessage, InterestItem } from '@/lib/interestCart';
import { supabase } from '@/integrations/supabase/client';
import { whatsappNumber } from '@/data/products';
import { getBrandDisplayName } from '@/lib/brandUtils';
import { getThumbnailUrl } from '@/lib/imageOptimization';
import { Button } from './ui/button';
import { Dialog, DialogPortal, DialogOverlay, DialogTitle, DialogDescription, DialogClose } from './ui/dialog';
import * as DialogPrimitive from '@radix-ui/react-dialog';

export const InterestCartButton = () => {
  const { items, setOpen } = useInterestCart();
  return (
    <Button variant="ghost" size="icon" className="relative shrink-0" onClick={() => setOpen(true)} aria-label={`Ver carrito (${items.length})`} title="Ver carrito">
      <ShoppingBag strokeWidth={1.5} />
      {items.length > 0 && <span className="absolute right-0 top-0 min-w-4 rounded-full bg-foreground px-1 text-[10px] leading-4 text-background">{items.length}</span>}
    </Button>
  );
};

const InterestCart = () => {
  const { items, open, setOpen, remove, clear } = useInterestCart();
  const { data: available, isFetching, isError, refetch } = useQuery({
    queryKey: ['interest-cart', items.map(item => item.id)],
    enabled: open && items.length > 0,
    staleTime: 0,
    queryFn: async () => {
      const { data, error } = await supabase.from('products').select('id,name,caption,brand,image_url,category')
        .in('id', items.map(item => item.id)).eq('is_active', true).is('deleted_at', null);
      if (error) throw error;
      return data.map(row => ({ id: row.id, name: row.name, caption: row.caption, brand: row.brand, imageUrl: row.image_url, category: row.category })) as InterestItem[];
    },
  });
  const currentItems = items.map(item => available?.find(current => current.id === item.id)).filter((item): item is InterestItem => !!item);
  const href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(interestMessage(currentItems))}`;
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogPortal>
        <DialogOverlay className="z-[300] bg-foreground/50 backdrop-blur-sm" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-[301] flex max-h-[85dvh] w-[calc(100%-24px)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col border border-border bg-background p-5 shadow-lg outline-none">
          <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
            <DialogTitle className="font-serif text-2xl font-normal">Tu carrito</DialogTitle>
            <DialogClose asChild><Button variant="ghost" size="sm">Cerrar</Button></DialogClose>
          </div>
          <DialogDescription className="sr-only">Prendas seleccionadas para consultar juntas por WhatsApp.</DialogDescription>
          {items.length === 0 ? <p className="py-12 text-center text-sm text-muted-foreground">Tu carrito está vacío.</p> : (
            <>
              <div className="min-h-0 overflow-y-auto divide-y divide-border">
                {items.map(item => {
                  const current = available?.find(row => row.id === item.id);
                  const unavailable = available !== undefined && !current && !isFetching;
                  const display = current ?? item;
                  return (
                    <div key={item.id} className="flex items-center gap-3 py-4">
                      <img src={getThumbnailUrl(display.imageUrl, 150)} alt={productName(display)} className="h-24 w-14 shrink-0 object-contain bg-secondary" />
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm">{productName(display)}</p>
                        {display.brand && <p className="mt-1 text-xs text-muted-foreground">{getBrandDisplayName(display.brand)}</p>}
                        {unavailable && <p className="mt-1 text-xs text-muted-foreground">Ya no está disponible</p>}
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => remove(item.id)} aria-label={`Quitar ${productName(display)}`} title="Quitar prenda"><Trash2 /></Button>
                    </div>
                  );
                })}
              </div>
              <div className="space-y-3 border-t border-border pt-4">
                {isError ? <Button variant="outline" className="w-full" onClick={() => refetch()}>Reintentar consulta de prendas</Button>
                  : isFetching ? <Button disabled className="w-full">Comprobando prendas…</Button>
                  : currentItems.length > 0 ? <Button asChild className="h-auto min-h-11 w-full whitespace-normal"><a href={href} target="_blank" rel="noopener noreferrer"><MessageCircle />Consultar {currentItems.length} {currentItems.length === 1 ? 'prenda' : 'prendas'} por WhatsApp</a></Button>
                  : <p className="text-sm text-muted-foreground">Estas prendas ya no están disponibles.</p>}
                <Button variant="ghost" size="sm" className="w-full text-muted-foreground" onClick={clear}>Vaciar carrito</Button>
              </div>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
};
export default InterestCart;