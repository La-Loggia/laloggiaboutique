import { useState, useRef, useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

import { useAllProducts, useCreateProduct, useUpdateProduct, useDeleteProduct, useUploadImage, useUpdateProductOrder, Product, ProductCategory } from '@/hooks/useProducts';
import { brands, Brand } from '@/data/products';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { LogOut, Upload, Trash2, Plus, Images, Pencil, GripVertical, ChevronDown, ChevronRight, X, Eye, Inbox, Undo2 } from 'lucide-react';
import ProductImageManager from '@/components/ProductImageManager';
import TrashDialog from '@/components/TrashDialog';
import UploadProductDialog from '@/components/UploadProductDialog';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// --- Visibility Presets ---
interface VisibilityState {
  showInLatest: boolean;
  showInSection: boolean;
  showInBrand: boolean;
}


const categoryLabels: Record<ProductCategory, string> = {
  'ropa': 'Novedades',
  'bolsos': 'Bolsos',
  'plumiferos': 'Plumíferos',
  'camisetas': 'Camisetas',
  'jeans': 'Espacio Jeans',
  'outfits': 'Inspírate (outfits)',
};

// --- Visibility Toggle Component ---
const VisibilityToggles = ({ 
  showInLatest, showInSection, showInBrand, showBrandToggle,
  onChange 
}: VisibilityState & { showBrandToggle: boolean; onChange: (state: Partial<VisibilityState>) => void }) => {
  const toggles = [
    { key: 'showInLatest' as const, label: 'Novedades', icon: '📰' },
    { key: 'showInSection' as const, label: 'Sección', icon: '📂' },
    ...(showBrandToggle ? [{ key: 'showInBrand' as const, label: 'Marca', icon: '🏷️' }] : []),
  ];
  const state = { showInLatest, showInSection, showInBrand };

  return (
    <div className="flex gap-1.5">
      {toggles.map(t => (
        <button
          key={t.key}
          onClick={() => onChange({ [t.key]: !state[t.key] })}
          className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium transition-colors ${
            state[t.key]
              ? 'bg-foreground text-background'
              : 'bg-secondary text-muted-foreground'
          }`}
          title={`${state[t.key] ? 'Ocultar de' : 'Mostrar en'} ${t.label}`}
        >
          <span>{t.icon}</span>
          <span className="hidden sm:inline">{t.label}</span>
        </button>
      ))}
    </div>
  );
};

// --- Sortable Product Row ---
interface SortableProductProps {
  product: Product;
  onToggleActive: (product: Product) => void;
  onDelete: (id: string) => void;
  onManageImages: (product: Product) => void;
  onReplaceImage: (product: Product) => void;
  onChangeBrand: (product: Product, newBrand: Brand) => void;
  onChangeCategory: (product: Product, newCategory: ProductCategory) => void;
  onChangeVisibility: (product: Product, state: Partial<VisibilityState>) => void;
  onReturnToSubmissions: (product: Product) => void;
  onChangeCaption: (product: Product, caption: string) => void;
  onChangeName: (product: Product, name: string) => Promise<void>;
}

const NameEditor = ({ product, onSave }: { product: Product; onSave: (product: Product, name: string) => Promise<void> }) => {
  const [value, setValue] = useState(product.name ?? '');
  const [saving, setSaving] = useState(false);
  useEffect(() => setValue(product.name ?? ''), [product.name]);
  return (
    <div className="mt-2 space-y-1">
      <Input value={value} onChange={e => setValue(e.target.value)} aria-label="Nombre del producto" placeholder="Nombre del producto (opcional)" className="h-8 text-xs" />
      {value.trim() !== (product.name ?? '').trim() && <Button size="sm" variant="outline" disabled={saving} className="h-7 text-xs" onClick={async () => {
        setSaving(true);
        try { await onSave(product, value); } finally { setSaving(false); }
      }}>{saving ? 'Guardando…' : 'Guardar nombre'}</Button>}
    </div>
  );
};

const CaptionEditor = ({ product, onSave }: { product: Product; onSave: (product: Product, caption: string) => void }) => {
  const [value, setValue] = useState(product.caption ?? '');
  useEffect(() => setValue(product.caption ?? ''), [product.caption]);
  const dirty = value.trim() !== (product.caption ?? '').trim();
  return (
    <div className="mt-2 space-y-1">
      <Textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={'Leyenda opcional (una prenda por línea)\nBomber — Saint Tropez'}
        className="min-h-[60px] text-xs"
        aria-label="Leyenda de la ficha"
      />
      {dirty && (
        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => onSave(product, value)}>
          Guardar leyenda
        </Button>
      )}
    </div>
  );
};

const SortableProduct = ({ product, onToggleActive, onDelete, onManageImages, onReplaceImage, onChangeBrand, onChangeCategory, onChangeVisibility, onReturnToSubmissions, onChangeCaption, onChangeName }: SortableProductProps) => {

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: product.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const showBrand = product.category !== 'jeans' && product.category !== 'outfits' && product.brand !== null;

  return (
    <div ref={setNodeRef} style={style} className="bg-background/50 rounded-lg p-3">
      <div className="flex gap-3">
        <button
          {...attributes}
          {...listeners}
          className="p-1 cursor-grab active:cursor-grabbing touch-none text-muted-foreground hover:text-foreground self-start mt-2"
          aria-label="Arrastrar para reordenar"
        >
          <GripVertical className="w-5 h-5" />
        </button>
        
        <div className="relative shrink-0">
          <img
            src={product.imageUrl}
            alt={product.brand || 'Sin marca'}
            className="w-16 h-20 md:w-20 md:h-24 object-cover rounded"
          />
          <button
            onClick={() => onReplaceImage(product)}
            className="absolute -top-1 -right-1 p-1.5 bg-foreground text-background rounded-full hover:bg-foreground/80"
            title="Reemplazar imagen"
          >
            <Pencil className="w-3 h-3" />
          </button>
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-muted-foreground">
              {product.createdAt.toLocaleDateString('es-ES')}
            </p>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => onManageImages(product)}
                title="Gestionar imágenes"
              >
                <Images className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => onReturnToSubmissions(product)}
                title="Devolver a subidas (recupera las fotos originales)"
              >
                <Undo2 className="w-4 h-4" />
              </Button>

              <Switch
                checked={product.isActive}
                onCheckedChange={() => onToggleActive(product)}
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(product.id)}
                className="text-destructive hover:text-destructive h-8 w-8"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          <div className="mb-2 grid grid-cols-2 gap-1.5">
            {showBrand && product.brand && (
              <Select
                value={product.brand}
                onValueChange={(v) => onChangeBrand(product, v as Brand)}
              >
                <SelectTrigger className="h-8 text-xs px-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {brands.map((brand) => (
                    <SelectItem key={brand} value={brand} className="text-xs">{brand}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Select
              value={product.category}
              onValueChange={(v) => onChangeCategory(product, v as ProductCategory)}
            >
              <SelectTrigger className="h-8 text-xs px-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(categoryLabels) as ProductCategory[]).map((cat) => (
                  <SelectItem key={cat} value={cat} className="text-xs">{categoryLabels[cat]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <VisibilityToggles
            showInLatest={product.showInLatest}
            showInSection={product.showInSection}
            showInBrand={product.showInBrand}
            showBrandToggle={showBrand}
            onChange={(state) => onChangeVisibility(product, state)}
          />
          <CaptionEditor product={product} onSave={onChangeCaption} />
          <NameEditor product={product} onSave={onChangeName} />
        </div>
      </div>
    </div>
  );
};

// Upload dialog moved to src/components/UploadProductDialog.tsx

// --- Main Admin Page ---
const Admin = () => {
  const { user, isAdmin, isSubmissionsReader, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const replaceImageInputRef = useRef<HTMLInputElement>(null);
  
  const [collapsedSections, setCollapsedSections] = useState<Record<ProductCategory, boolean>>({
    ropa: false,
    bolsos: false,
    plumiferos: false,
    camisetas: false,
    jeans: false,
    outfits: false,
  });
  const [isUploading, setIsUploading] = useState(false);
  const [managingProduct, setManagingProduct] = useState<Product | null>(null);
  const [replacingProduct, setReplacingProduct] = useState<Product | null>(null);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [showTrash, setShowTrash] = useState(false);
  
  const { data: products, isLoading: productsLoading } = useAllProducts();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const uploadImage = useUploadImage();
  const updateProductOrder = useUpdateProductOrder();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const productsByCategory = (category: ProductCategory) =>
    products?.filter(p => p.category === category) || [];

  const toggleSection = (cat: ProductCategory) => {
    setCollapsedSections(prev => ({ ...prev, [cat]: !prev[cat] }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Cargando...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (isSubmissionsReader) return <Navigate to="/admin/subidas" replace />;

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="font-serif text-2xl text-foreground mb-2">Acceso denegado</h1>
          <p className="text-muted-foreground mb-4">No tienes permisos de administrador.</p>
          <Button onClick={() => signOut()} variant="outline">
            Cerrar sesión
          </Button>
        </div>
      </div>
    );
  }

  const handleReplaceImage = (product: Product) => {
    setReplacingProduct(product);
    replaceImageInputRef.current?.click();
  };

  const handleReplaceImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !replacingProduct) return;

    setIsUploading(true);
    try {
      const imageUrl = await uploadImage.mutateAsync(file);
      await updateProduct.mutateAsync({ id: replacingProduct.id, imageUrl });
      toast.success('Imagen reemplazada correctamente');
    } catch (error) {
      toast.error('Error al reemplazar la imagen');
    } finally {
      setIsUploading(false);
      setReplacingProduct(null);
      if (replaceImageInputRef.current) replaceImageInputRef.current.value = '';
    }
  };

  const handleToggleActive = async (product: Product) => {
    try {
      await updateProduct.mutateAsync({ id: product.id, isActive: !product.isActive });
      toast.success(product.isActive ? 'Prenda desactivada' : 'Prenda activada');
    } catch (error) {
      toast.error('Error al actualizar');
    }
  };

  const handleChangeBrand = async (product: Product, newBrand: Brand) => {
    if (product.brand === newBrand) return;
    try {
      await updateProduct.mutateAsync({ id: product.id, brand: newBrand });
      toast.success(`Marca cambiada a ${newBrand}`);
    } catch (error) {
      toast.error('Error al cambiar la marca');
    }
  };

  const handleChangeCategory = async (product: Product, newCategory: ProductCategory) => {
    if (product.category === newCategory) return;
    try {
      const updates: Parameters<typeof updateProduct.mutateAsync>[0] = { id: product.id, category: newCategory };
      // Switching to/from "jeans" affects brand semantics: jeans products have no brand.
      if (newCategory === 'jeans') {
        updates.brand = null;
        updates.showInBrand = false;
      }
      // Outfits mix brands: no brand page and kept out of Novedades.
      if (newCategory === 'outfits') {
        updates.brand = null;
        updates.showInBrand = false;
        updates.showInLatest = false;
        updates.showInSection = true;
      }
      await updateProduct.mutateAsync(updates);
      toast.success(`Categoría cambiada a ${categoryLabels[newCategory]}`);
    } catch (error) {
      toast.error('Error al cambiar la categoría');
    }
  };

  const handleChangeCaption = async (product: Product, caption: string) => {
    try {
      await updateProduct.mutateAsync({ id: product.id, caption });
      toast.success(caption.trim() ? 'Leyenda guardada' : 'Leyenda eliminada');
    } catch (error) {
      toast.error('Error al guardar la leyenda');
    }
  };

  const handleChangeName = async (product: Product, name: string) => {
    try {
      await updateProduct.mutateAsync({ id: product.id, name });
      toast.success(name.trim() ? 'Nombre guardado' : 'Nombre eliminado');
    } catch {
      toast.error('Error al guardar el nombre');
    }
  };

  const handleChangeVisibility = async (product: Product, state: Partial<VisibilityState>) => {
    try {
      await updateProduct.mutateAsync({ id: product.id, ...state });
      toast.success('Visibilidad actualizada');
    } catch (error) {
      toast.error('Error al cambiar la visibilidad');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta prenda?')) return;
    try {
      await deleteProduct.mutateAsync(id);
      toast.success('Prenda eliminada');
    } catch (error) {
      toast.error('Error al eliminar');
    }
  };

  const handleReturnToSubmissions = async (product: Product) => {
    const { data, error } = await supabase
      .from('outfit_submissions')
      .select('id')
      .eq('published_product_id', product.id)
      .maybeSingle();

    if (error) {
      console.error(error);
      toast.error('Error al buscar la subida original');
      return;
    }
    if (!data) {
      toast.error('Esta prenda no tiene fotos originales guardadas');
      return;
    }
    if (!confirm('¿Devolver esta prenda a Subidas? Se borrará el producto publicado y sus fotos finales, recuperando las fotos originales del dueño.')) return;

    try {
      const { error: updateError } = await supabase
        .from('outfit_submissions')
        .update({ reviewed: false, published_product_id: null, published_at: null })
        .eq('id', data.id);
      if (updateError) throw updateError;

      await deleteProduct.mutateAsync(product.id);
      toast.success('Devuelta a Subidas con sus fotos originales');
    } catch (err) {
      console.error(err);
      toast.error('No se pudo devolver a Subidas');
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const handleDragEnd = (category: ProductCategory) => async (event: DragEndEvent) => {
    const { active, over } = event;
    const categoryProducts = productsByCategory(category);
    
    if (over && active.id !== over.id && categoryProducts.length > 0) {
      const oldIndex = categoryProducts.findIndex((p) => p.id === active.id);
      const newIndex = categoryProducts.findIndex((p) => p.id === over.id);
      const newOrder = arrayMove(categoryProducts, oldIndex, newIndex);

      // Preserve existing display_order slots of this subset so we don't
      // collide with products from other categories.
      const slots = categoryProducts
        .map(p => p.displayOrder)
        .sort((a, b) => a - b);

      const updates = newOrder.map((p, index) => ({
        id: p.id,
        displayOrder: slots[index],
      }));
      
      try {
        await updateProductOrder.mutateAsync(updates);
        toast.success('Orden guardado');
      } catch (error) {
        toast.error('Error al guardar el orden');
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background border-b border-border">
        <div className="flex items-center justify-between px-4 py-3">
          <div>
            <h1 className="font-serif text-xl tracking-wide text-foreground">LA LOGGIA</h1>
            <p className="text-xs text-muted-foreground">Admin</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/admin/subidas')}
              title="Outfits subidos por los dueños"
            >
              <Inbox className="w-4 h-4 mr-1" />
              Subidas
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowTrash(true)}
              title="Prendas eliminadas (se guardan 30 días)"
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Papelera
            </Button>
            <Button
              onClick={() => setShowUploadDialog(true)}
              className="bg-foreground text-background hover:bg-foreground/90"
              size="sm"
            >
              <Plus className="w-4 h-4 mr-1" />
              Nueva prenda
            </Button>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <input
        ref={replaceImageInputRef}
        type="file"
        accept="image/*"
        onChange={handleReplaceImageSelect}
        className="hidden"
      />

      <main className="p-4 space-y-4">
        {productsLoading ? (
          <p className="text-muted-foreground text-center py-8">Cargando...</p>
        ) : (
          (['ropa', 'bolsos', 'plumiferos', 'camisetas', 'jeans', 'outfits'] as ProductCategory[]).map((category) => {
            const categoryProducts = productsByCategory(category);
            const isCollapsed = collapsedSections[category];
            
            return (
              <section key={category} className="bg-secondary/30 rounded-lg overflow-hidden">
                <button
                  onClick={() => toggleSection(category)}
                  className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <h2 className="font-sans text-sm font-medium uppercase tracking-wider">
                      {categoryLabels[category]}
                    </h2>
                    <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
                      {categoryProducts.length}
                    </span>
                  </div>
                  {isCollapsed ? (
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>
                
                {!isCollapsed && (
                  <div className="px-4 pb-4">
                    {categoryProducts.length === 0 ? (
                      <p className="text-muted-foreground text-center py-4 text-sm">
                        No hay prendas en esta sección
                      </p>
                    ) : (
                      <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd(category)}
                      >
                        <SortableContext
                          items={categoryProducts.map(p => p.id)}
                          strategy={verticalListSortingStrategy}
                        >
                          <div className="space-y-3">
                            {categoryProducts.map((product) => (
                              <SortableProduct
                                key={product.id}
                                product={product}
                                onToggleActive={handleToggleActive}
                                onDelete={handleDelete}
                                onManageImages={setManagingProduct}
                                onReplaceImage={handleReplaceImage}
                                onChangeBrand={handleChangeBrand}
                                onChangeCategory={handleChangeCategory}
                                onChangeVisibility={handleChangeVisibility}
                                onReturnToSubmissions={handleReturnToSubmissions}
                                onChangeCaption={handleChangeCaption}
                                onChangeName={handleChangeName}
                              />
                            ))}
                          </div>
                        </SortableContext>
                      </DndContext>
                    )}
                  </div>
                )}
              </section>
            );
          })
        )}
      </main>

      <UploadProductDialog open={showUploadDialog} onClose={() => setShowUploadDialog(false)} />

      <TrashDialog open={showTrash} onClose={() => setShowTrash(false)} />

      {managingProduct && (
        <ProductImageManager
          product={managingProduct}
          onClose={() => setManagingProduct(null)}
        />
      )}
    </div>
  );
};

export default Admin;
