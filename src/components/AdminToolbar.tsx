import { useRef, useState } from 'react';
import UploadProductDialog from '@/components/UploadProductDialog';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useAdminContext } from '@/contexts/AdminContext';
import { useUploadImage, useCreateProduct, ProductCategory } from '@/hooks/useProducts';
import { useCampaigns } from '@/hooks/useCampaigns';
import { Brand, brands } from '@/data/products';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { Pencil, Upload, LogOut, X, Settings, ChevronDown } from 'lucide-react';

const categoryLabels: Record<ProductCategory, string> = {
  'ropa': 'Ropa',
  'bolsos': 'Bolsos',
  'plumiferos': 'Plumíferos',
  'camisetas': 'Camisetas',
  'jeans': 'Espacio Jeans',
  'outfits': 'Inspírate (outfits)',
};

const AdminToolbar = () => {
  const { isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const { isEditMode, setIsEditMode, isUploading, setIsUploading } = useAdminContext();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [selectedBrand, setSelectedBrand] = useState<Brand>('MOOR');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('ropa');
  const [showUploadPanel, setShowUploadPanel] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  const uploadImage = useUploadImage();
  const createProduct = useCreateProduct();
  const { data: campaigns } = useCampaigns();

  if (!isAdmin) return null;

  // Collapsed state - mini floating circle button
  if (isCollapsed) {
    return (
      <button
        onClick={() => setIsCollapsed(false)}
        className="fixed bottom-4 right-4 z-[150] w-12 h-12 bg-foreground text-background rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform duration-200"
        aria-label="Abrir herramientas de admin"
      >
        <Settings className="w-5 h-5" />
      </button>
    );
  }

  const handleLogout = async () => {
    await signOut();
    setIsEditMode(false);
    navigate('/');
  };

  return (
    <>
      {/* Fixed bottom toolbar */}
      <div className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-[150] flex items-center gap-2 ${showUploadPanel ? 'hidden' : ''}`}>
        {/* Main toolbar */}
        <div className="flex items-center gap-3 bg-foreground text-background px-4 py-2.5 rounded-full shadow-lg">
          {/* Collapse button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsCollapsed(true)}
            className="text-background hover:text-background hover:bg-background/20 h-8 w-8"
            aria-label="Minimizar barra"
          >
            <ChevronDown className="w-4 h-4" />
          </Button>
          
          <div className="w-px h-5 bg-background/30" />
          
          {/* Edit mode toggle */}
          <div className="flex items-center gap-2">
            <Pencil className="w-4 h-4" />
            <span className="text-xs font-medium hidden sm:inline">Editar</span>
            <Switch
              checked={isEditMode}
              onCheckedChange={setIsEditMode}
              className="data-[state=checked]:bg-background/30"
            />
          </div>
          
          <div className="w-px h-5 bg-background/30" />
          
          {/* Upload button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowUploadPanel(true)}
            className="text-background hover:text-background hover:bg-background/20 gap-2 px-2"
          >
            <Upload className="w-4 h-4" />
            <span className="hidden sm:inline text-xs">Subir</span>
          </Button>
          
          <div className="w-px h-5 bg-background/30" />
          
          {/* Admin panel link */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/admin')}
            className="text-background hover:text-background hover:bg-background/20 gap-2 px-2"
          >
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline text-xs">Panel</span>
          </Button>
          
          <div className="w-px h-5 bg-background/30" />
          
          {/* Logout */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            className="text-background hover:text-background hover:bg-background/20 h-8 w-8"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
      
      <UploadProductDialog
        open={showUploadPanel}
        onClose={() => setShowUploadPanel(false)}
        campaignId={campaigns?.find(c => c.isActive)?.id}
      />
    </>
  );
};

export default AdminToolbar;
