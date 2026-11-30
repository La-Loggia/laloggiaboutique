import { describe, expect, test } from 'bun:test';
import { defaultVisibilityFor } from '../components/UploadProductDialog';

describe('upload visibility defaults', () => {
  test('outfit: only its section, no Novedades, no brand page', () => {
    expect(defaultVisibilityFor('outfits')).toEqual({ showInLatest: false, showInSection: true, showInBrand: false });
  });
  test('going back to a normal section restores full visibility', () => {
    defaultVisibilityFor('outfits');
    expect(defaultVisibilityFor('ropa')).toEqual({ showInLatest: true, showInSection: true, showInBrand: true });
  });
  test('jeans has no brand page', () => {
    expect(defaultVisibilityFor('jeans').showInBrand).toBe(false);
  });
});
