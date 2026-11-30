import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Brand } from '@/data/products';

export interface ProductImage {
  id: string;
  productId: string;
  imageUrl: string;
  displayOrder: number;
}

export type ProductCategory = 'ropa' | 'bolsos' | 'plumiferos' | 'camisetas' | 'jeans' | 'outfits';

export interface Product {
  id: string;
  name?: string | null;
  brand: Brand | null;
  imageUrl: string;
  isActive: boolean;
  campaignId: string | null;
  createdAt: Date;
  displayOrder: number;
  showInLatest: boolean;
  showInSection: boolean;
  showInBrand: boolean;
  category: ProductCategory;
  onSale: boolean;
  /** Leyenda opcional: prendas y marcas, una por línea */
  caption: string | null;
  additionalImages?: ProductImage[];
}

interface RawProduct {
  id: string;
  name?: string | null;
  brand: Brand | null;
  image_url: string;
  is_active: boolean;
  campaign_id: string | null;
  created_at: string;
  display_order: number;
  show_in_latest: boolean;
  show_in_section: boolean;
  show_in_brand: boolean;
  category: ProductCategory;
  on_sale?: boolean;
  caption?: string | null;
}

const mapProduct = (raw: RawProduct): Product => ({
  id: raw.id,
  name: raw.name ?? null,
  brand: raw.brand,
  imageUrl: raw.image_url,
  isActive: raw.is_active,
  campaignId: raw.campaign_id,
  createdAt: new Date(raw.created_at),
  displayOrder: raw.display_order,
  showInLatest: raw.show_in_latest,
  showInSection: raw.show_in_section,
  showInBrand: raw.show_in_brand,
  category: raw.category,
  onSale: raw.on_sale ?? false,
  caption: raw.caption ?? null,
});

const mapProductImage = (raw: { id: string; product_id: string; image_url: string; display_order: number }): ProductImage => ({
  id: raw.id,
  productId: raw.product_id,
  imageUrl: raw.image_url,
  displayOrder: raw.display_order,
});

export const useProductImages = (productId: string) => {
  return useQuery({
    queryKey: ['product-images', productId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('product_images')
        .select('*')
        .eq('product_id', productId)
        .order('display_order', { ascending: true });
      
      if (error) throw error;
      return data.map(mapProductImage);
    },
    enabled: !!productId,
  });
};

export const useActiveProducts = () => {
  return useQuery({
    queryKey: ['products', 'active-public'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .neq('category', 'outfits')
        .is('deleted_at', null)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data as RawProduct[]).map(mapProduct);
    },
  });
};

export const useLatestProducts = (limit?: number) => {
  return useQuery({
    queryKey: ['products', 'latest', limit],
    queryFn: async () => {
      let query = supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .eq('show_in_latest', true)
        .neq('category', 'outfits')
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });
      
      if (limit) {
        query = query.limit(limit);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return (data as RawProduct[]).map(mapProduct);
    },
  });
};

export const useProductsByBrand = (brand: Brand) => {
  return useQuery({
    queryKey: ['products', 'brand', brand],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('brand', brand)
        .eq('is_active', true)
        .eq('show_in_brand', true)
        .neq('category', 'outfits')
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return (data as RawProduct[]).map(mapProduct);
    },
  });
};

export const useProductsByCategory = (category: ProductCategory) => {
  return useQuery({
    queryKey: ['products', 'category', category],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .eq('category', category)
        .eq('show_in_section', true)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return (data as RawProduct[]).map(mapProduct);
    },
  });
};

export const useAllProducts = () => {
  return useQuery({
    queryKey: ['products', 'all'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .is('deleted_at', null)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return (data as RawProduct[]).map(mapProduct);
    },
  });
};

export interface DeletedProduct extends Product {
  deletedAt: Date;
}

export const useDeletedProducts = () => {
  return useQuery({
    queryKey: ['products', 'deleted'],
    queryFn: async () => {
      await supabase.rpc('purge_expired_deleted_products' as never);

      const { data, error } = await supabase
        .from('products')
        .select('*')
        .not('deleted_at', 'is', null)
        .order('deleted_at', { ascending: false });

      if (error) throw error;
      return (data as (RawProduct & { deleted_at: string })[]).map((raw) => ({
        ...mapProduct(raw),
        deletedAt: new Date(raw.deleted_at),
      })) as DeletedProduct[];
    },
  });
};

export const useSoftDeleteProducts = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ids: string[]) => {
      const { error } = await supabase.rpc('soft_delete_products' as never, { _ids: ids } as never);
      if (error) throw error;
      return ids.length;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};

export const useRestoreProducts = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ids: string[]) => {
      const { error } = await supabase.rpc('restore_products' as never, { _ids: ids } as never);
      if (error) throw error;
      return ids.length;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};

export const useSaleProducts = () => {
  return useQuery({
    queryKey: ['products', 'sale'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .eq('on_sale', true)
        .neq('category', 'outfits')
        .is('deleted_at', null)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data as RawProduct[]).map(mapProduct);
    },
  });
};

export const useSetProductsSale = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ ids, onSale }: { ids: string[]; onSale: boolean }) => {
      const { error } = await supabase.rpc('set_products_sale' as never, { _ids: ids, _on_sale: onSale } as never);
      if (error) throw error;
      return ids.length;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};

export const useReorderProducts = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (items: { id: string; displayOrder: number }[]) => {
      const { error } = await supabase.rpc('reorder_products' as never, {
        _ids: items.map((i) => i.id),
        _orders: items.map((i) => i.displayOrder),
      } as never);
      if (error) throw error;
      return items.length;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ brand, imageUrl, campaignId, category, showInLatest, showInSection, showInBrand, caption, name }: { 
      brand?: Brand | null; 
      name?: string | null;
      imageUrl: string; 
      caption?: string | null;
      campaignId?: string; 
      category?: ProductCategory; 
      showInLatest?: boolean;
      showInSection?: boolean;
      showInBrand?: boolean;
    }) => {
      await supabase.rpc('increment_all_product_orders' as any);
      
      const { data, error } = await supabase
        .from('products')
        .insert({
          brand: brand ?? null,
          image_url: imageUrl,
          campaign_id: campaignId || null,
          display_order: 0,
          category: category || 'ropa',
          show_in_latest: showInLatest ?? true,
          show_in_section: showInSection ?? true,
          show_in_brand: showInBrand ?? true,
          caption: caption?.trim() ? caption.trim() : null,
          name: name?.trim() || null,
        } as any)
        .select()
        .single();
      
      if (error) throw error;
      return mapProduct(data as RawProduct);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, isActive, brand, campaignId, imageUrl, category, showInLatest, showInSection, showInBrand, caption, name }: { 
      id: string; 
      name?: string | null;
      caption?: string | null;
      isActive?: boolean; 
      brand?: Brand | null; 
      campaignId?: string | null; 
      imageUrl?: string; 
      category?: ProductCategory;
      showInLatest?: boolean;
      showInSection?: boolean;
      showInBrand?: boolean;
    }) => {
      const updates: Record<string, unknown> = {};
      if (isActive !== undefined) updates.is_active = isActive;
      if (brand !== undefined) updates.brand = brand;
      if (campaignId !== undefined) updates.campaign_id = campaignId;
      if (imageUrl !== undefined) updates.image_url = imageUrl;
      if (category !== undefined) updates.category = category;
      if (showInLatest !== undefined) updates.show_in_latest = showInLatest;
      if (showInSection !== undefined) updates.show_in_section = showInSection;
      if (showInBrand !== undefined) updates.show_in_brand = showInBrand;
      if (caption !== undefined) updates.caption = caption?.trim() ? caption.trim() : null;
      if (name !== undefined) updates.name = name?.trim() || null;
      
      const { error } = await supabase
        .from('products')
        .update(updates)
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['bolsos'] });
      queryClient.invalidateQueries({ queryKey: ['interest-cart'] });
    },
  });
};

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};

export const useUploadImage = () => {
  return useMutation({
    mutationFn: async (file: File) => {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(fileName, file);
      
      if (uploadError) throw uploadError;
      
      const { data } = supabase.storage
        .from('product-images')
        .getPublicUrl(fileName);
      
      return data.publicUrl;
    },
  });
};

export const useAddProductImage = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ productId, imageUrl, displayOrder }: { productId: string; imageUrl: string; displayOrder?: number }) => {
      const { data, error } = await supabase
        .from('product_images')
        .insert({
          product_id: productId,
          image_url: imageUrl,
          display_order: displayOrder ?? 0,
        })
        .select()
        .single();
      
      if (error) throw error;
      return mapProductImage(data);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['product-images', variables.productId] });
    },
  });
};

export const useDeleteProductImage = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ imageId, productId }: { imageId: string; productId: string }) => {
      const { error } = await supabase
        .from('product_images')
        .delete()
        .eq('id', imageId);
      
      if (error) throw error;
      return productId;
    },
    onSuccess: (productId) => {
      queryClient.invalidateQueries({ queryKey: ['product-images', productId] });
    },
  });
};

export const useUpdateProductImageOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ images, productId }: { images: { id: string; displayOrder: number }[]; productId: string }) => {
      const updates = images.map(img => 
        supabase
          .from('product_images')
          .update({ display_order: img.displayOrder })
          .eq('id', img.id)
      );
      
      await Promise.all(updates);
      return productId;
    },
    onSuccess: (productId) => {
      queryClient.invalidateQueries({ queryKey: ['product-images', productId] });
    },
  });
};

export const useUpdateProductOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (products: { id: string; displayOrder: number }[]) => {
      const updates = products.map(p => 
        supabase
          .from('products')
          .update({ display_order: p.displayOrder })
          .eq('id', p.id)
      );
      
      await Promise.all(updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};
