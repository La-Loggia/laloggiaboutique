import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { InterestItem, addInterestItem, removeInterestItem, readInterestItems } from '@/lib/interestCart';

const storageKey = 'laloggia-interest-cart';
interface InterestCartState {
  items: InterestItem[];
  add: (item: InterestItem) => void;
  remove: (id: string) => void;
  clear: () => void;
  open: boolean;
  setOpen: (open: boolean) => void;
}
const InterestCartContext = createContext<InterestCartState | null>(null);

export const InterestCartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<InterestItem[]>(() => {
    try { return readInterestItems(localStorage.getItem(storageKey)); } catch { return []; }
  });
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(items)); } catch { /* Browsing still works if storage is unavailable. */ }
  }, [items]);
  return (
    <InterestCartContext.Provider value={{ items, open, setOpen,
      add: item => setItems(current => addInterestItem(current, item)),
      remove: id => setItems(current => removeInterestItem(current, id)),
      clear: () => setItems([]),
    }}>{children}</InterestCartContext.Provider>
  );
};

export const useInterestCart = () => {
  const cart = useContext(InterestCartContext);
  if (!cart) throw new Error('InterestCartProvider is required');
  return cart;
};