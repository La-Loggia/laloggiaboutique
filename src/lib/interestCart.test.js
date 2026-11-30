import { describe, expect, test } from 'bun:test';
import { addInterestItem, removeInterestItem, interestMessage, productName, productPanelVisible, readInterestItems } from './interestCart';

const first = { id: 'a', name: 'Abrigo corto', brand: 'Mela', imageUrl: 'https://example.com/a.jpg', category: 'ropa' };
const second = { id: 'b', name: 'Bolso negro', brand: 'Replay', imageUrl: 'https://example.com/b.jpg', category: 'bolsos' };
describe('carrito de interés para WhatsApp', () => {
  test('añade prendas distintas sin duplicar una misma ficha', () => {
    expect(addInterestItem(addInterestItem([first], second), first)).toEqual([first, second]);
  });
  test('quitar una prenda conserva las demás', () => {
    expect(removeInterestItem([first, second], 'a')).toEqual([second]);
  });
  test('un WhatsApp conjunto incluye nombres y fotos de todas las prendas', () => {
    const message = interestMessage([first, second]);
    expect(message).toContain('1. Abrigo corto — Mela');
    expect(message).toContain('2. Bolso negro — Replay');
    expect(message).toContain(first.imageUrl);
    expect(message).toContain(second.imageUrl);
  });
  test('el nombre explícito es independiente de la leyenda', () => {
    expect(productName({ ...first, caption: 'Otra descripción' })).toBe('Abrigo corto');
  });
  test('una prenda antigua puede usar la primera línea de su leyenda sin modificarla', () => {
    expect(productName({ ...first, name: null, caption: 'Sudadera — Mela\nDetalle' })).toBe('Sudadera — Mela');
  });
  test('la caja se oculta al bajar y reaparece al subir', () => {
    expect(productPanelVisible(100, 180, true)).toBe(false);
    expect(productPanelVisible(180, 100, false)).toBe(true);
  });
  test('el carrito persiste y tolera datos inválidos', () => {
    expect(readInterestItems(JSON.stringify([first, second, first]))).toEqual([first, second]);
    expect(readInterestItems('not json')).toEqual([]);
    expect(readInterestItems('[{"id":42}]')).toEqual([]);
  });
});