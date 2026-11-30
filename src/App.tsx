import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { AdminProvider } from "@/contexts/AdminContext";
import { ViewedProductsProvider } from "@/contexts/ViewedProductsContext";
import Index from "./pages/Index";
import LatestProducts from "./pages/LatestProducts";
import BrandPage from "./pages/BrandPage";
import Bolsos from "./pages/Bolsos";
import BolsosBrandPage from "./pages/BolsosBrandPage";
import Plumiferos from "./pages/Plumiferos";
import Camisetas from "./pages/Camisetas";
import EspacioJeans from "./pages/EspacioJeans";
import Outfits from "./pages/Outfits";
import Admin from "./pages/Admin";
import AdminLogin from "./pages/AdminLogin";
import AdminSubmissions from "./pages/AdminSubmissions";
import UploadOutfit from "./pages/UploadOutfit";
import DeleteProducts from "./pages/DeleteProducts";
import MarkSaleProducts from "./pages/MarkSaleProducts";
import MoveProducts from "./pages/MoveProducts";
import SaleProducts from "./pages/SaleProducts";
import NotFound from "./pages/NotFound";
import ModaItalianaAlicante from "./pages/ModaItalianaAlicante";
import RebajasIsland from "@/components/RebajasIsland";
import OwnerAccess from "@/components/OwnerAccess";
import { InterestCartProvider } from '@/contexts/InterestCartContext';
import InterestCart from '@/components/InterestCart';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <AdminProvider>
        <ViewedProductsProvider>
        <InterestCartProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/clientas" element={<Index />} />
              <Route path="/moda-italiana-mujer-alicante" element={<ModaItalianaAlicante />} />
              <Route path="/novedades" element={<LatestProducts />} />
              <Route path="/marca/:brandSlug" element={<BrandPage />} />
              <Route path="/bolsos" element={<Bolsos />} />
              <Route path="/bolsos/:brandSlug" element={<BolsosBrandPage />} />
              <Route path="/plumiferos" element={<Plumiferos />} />
              <Route path="/camisetas" element={<Camisetas />} />
              <Route path="/espacio-jeans" element={<EspacioJeans />} />
              <Route path="/outfits" element={<Outfits />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin/subidas" element={<AdminSubmissions />} />
              <Route path="/subirprenda" element={<OwnerAccess><UploadOutfit /></OwnerAccess>} />
              <Route path="/rebajas" element={<SaleProducts />} />
              <Route path="/subirprenda/eliminar" element={<OwnerAccess><DeleteProducts /></OwnerAccess>} />
              <Route path="/subirprenda/rebajas" element={<OwnerAccess><MarkSaleProducts /></OwnerAccess>} />
              <Route path="/subirprenda/mover" element={<OwnerAccess><MoveProducts /></OwnerAccess>} />
              <Route path="/subirprendas" element={<Navigate to="/subirprenda" replace />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <RebajasIsland />
            <InterestCart />
          </BrowserRouter>
        </TooltipProvider>
        </InterestCartProvider>
        </ViewedProductsProvider>
      </AdminProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
