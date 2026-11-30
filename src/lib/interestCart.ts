import { getBrandDisplayName } from './brandUtils';

export interface InterestItem {
  id: string;
  name?: string | null;
  caption?: string | null;
  brand: string | null;
  imageUrl: string;
  category: string;
}

export const productName = (product: InterestItem) => product.name?.trim()
  || (product.category !== 'outfits' ? product.caption?.trim().split('\n')[0].trim() : '')
  || (product.category === 'outfits' ? 'Outfit de inspiración' : product.category === 'bolsos' ? 'Bolso' : 'Prenda');

export const addInterestItem = (items: InterestItem[], item: InterestItem) =>
  items.some(existing => existing.id === item.id) ? items : [...items, item];

export const removeInterestItem = (items: InterestItem[], id: string) => items.filter(item => item.id !== id);

export const interestMessage = (items: InterestItem[]) =>
  `Hola, me gustaría más información sobre estas prendas de La Loggia:\n\n${items.map((item, index) =>
    `${index + 1}. ${productName(item)}${item.brand ? ` — ${getBrandDisplayName(item.brand)}` : ''}\nReferencia: ${item.id}\n${item.imageUrl}`
  ).join('\n\n')}`;

export const productPanelVisible = (previous: number, current: number, visible: boolean) => {
  if (current <= 20) return true;
  if (Math.abs(current - previous) < 6) return visible;
  return current < previous;
};

export const readInterestItems = (value: string | null): InterestItem[] => {
  try {
    const parsed: unknown = JSON.parse(value ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is InterestItem => item && typeof item.id === 'string'
      && typeof item.imageUrl === 'string' && /^https?:\/\//.test(item.imageUrl)
      && typeof item.category === 'string' && (item.brand === null || typeof item.brand === 'string')
      && (item.name == null || typeof item.name === 'string') && (item.caption == null || typeof item.caption === 'string'))
      .reduce((items, item) => addInterestItem(items, item), [] as InterestItem[]);
  } catch { return []; }
};