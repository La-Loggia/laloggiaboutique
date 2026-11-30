import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, ChevronDown, ChevronUp } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { brands, Brand } from '@/data/products';
import { getBrandDisplayName } from '@/lib/brandUtils';

// Brands to exclude from "Marcas" section (they have their own categories)
const excludedFromMarcas: Brand[] = ['JOTT', 'RueMadam', 'Replay'];

// Filter brands for Marcas section
const marcasBrands = brands.filter(brand => !excludedFromMarcas.includes(brand));

const MobileMenu = () => {
  const [open, setOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleLinkClick = () => {
    setOpen(false);
  };

  const getBrandSlug = (brand: string): string => brand.toLowerCase();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button 
          className="p-2 text-foreground hover:text-muted-foreground transition-colors"
          aria-label="Abrir menú"
        >
          <Menu className="w-5 h-5" />
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[280px] p-0 bg-background">
        <SheetTitle className="sr-only">Menú de navegación</SheetTitle>
        <nav className="flex flex-col py-6">
          {/* Moda italiana en Alicante */}
          <Link 
            to="/moda-italiana-mujer-alicante" 
            onClick={handleLinkClick}
            className="px-6 py-3 text-sm tracking-[0.15em] uppercase text-foreground hover:bg-muted/50 transition-colors"
          >
            Moda italiana Alicante
          </Link>

          {/* Rebajas */}
          <Link
            to="/rebajas"
            onClick={handleLinkClick}
            className="flex items-center justify-between px-6 py-3 text-sm tracking-[0.15em] uppercase text-sale hover:bg-muted/50 transition-colors border-t border-border/30 font-medium"
          >
            <span>Rebajas</span>
            <span className="text-[9px] tracking-[0.1em] uppercase bg-sale text-sale-foreground px-2 py-0.5 rounded-full font-semibold">
              Sale
            </span>
          </Link>

          {/* Novedades */}
          <Link 
            to="/novedades" 
            onClick={handleLinkClick}
            className="px-6 py-3 text-sm tracking-[0.15em] uppercase text-foreground hover:bg-muted/50 transition-colors border-t border-border/30"
          >
            Novedades marcas
          </Link>

          {/* Bolsos */}
          <div className="border-t border-border/30">
            <button
              onClick={() => toggleSection('bolsos')}
              className="w-full flex items-center justify-between px-6 py-3 text-sm tracking-[0.15em] uppercase text-foreground hover:bg-muted/50 transition-colors"
            >
              <span>Bolsos</span>
              {expandedSections['bolsos'] ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {expandedSections['bolsos'] && (
              <div className="bg-muted/30">
                <Link 
                  to="/bolsos/rue-madam" 
                  onClick={handleLinkClick}
                  className="block px-8 py-2.5 text-xs tracking-[0.1em] text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                >
                  Rue Madam
                </Link>
                <Link 
                  to="/bolsos/replay" 
                  onClick={handleLinkClick}
                  className="block px-8 py-2.5 text-xs tracking-[0.1em] text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                >
                  Replay
                </Link>
                <Link 
                  to="/bolsos/rive-gauche" 
                  onClick={handleLinkClick}
                  className="block px-8 py-2.5 text-xs tracking-[0.1em] text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                >
                  Rive Gauche
                </Link>
              </div>
            )}
          </div>

          {/* Marcas */}
          <div className="border-t border-border/30">
            <button
              onClick={() => toggleSection('marcas')}
              className="w-full flex items-center justify-between px-6 py-3 text-sm tracking-[0.15em] uppercase text-foreground hover:bg-muted/50 transition-colors"
            >
              <span>Marcas</span>
              {expandedSections['marcas'] ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {expandedSections['marcas'] && (
              <div className="bg-muted/30">
                {marcasBrands.map((brand) => (
                  <Link 
                    key={brand}
                    to={`/marca/${getBrandSlug(brand)}`} 
                    onClick={handleLinkClick}
                    className="block px-8 py-2.5 text-xs tracking-[0.1em] text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                  >
                    {getBrandDisplayName(brand)}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Plumíferos / Chalecos */}
          <div className="border-t border-border/30">
            <Link 
              to="/plumiferos" 
              onClick={handleLinkClick}
              className="block px-6 py-3 text-sm tracking-[0.15em] uppercase text-foreground hover:bg-muted/50 transition-colors"
            >
              Plumíferos / Chalecos
            </Link>
          </div>

          {/* Inspírate */}
          <div className="border-t border-border/30">
            <Link 
              to="/outfits" 
              onClick={handleLinkClick}
              className="block px-6 py-3 text-sm tracking-[0.15em] uppercase text-foreground hover:bg-muted/50 transition-colors"
            >
              Inspírate
            </Link>
          </div>

          {/* Camisetas */}
          <div className="border-t border-border/30">
            <Link 
              to="/camisetas" 
              onClick={handleLinkClick}
              className="block px-6 py-3 text-sm tracking-[0.15em] uppercase text-foreground hover:bg-muted/50 transition-colors"
            >
              Camisetas
            </Link>
          </div>

          {/* Espacio Jeans */}
          <div className="border-t border-border/30">
            <Link 
              to="/espacio-jeans" 
              onClick={handleLinkClick}
              className="flex items-center justify-between px-6 py-3 text-sm tracking-[0.15em] uppercase text-foreground hover:bg-muted/50 transition-colors font-medium"
            >
              <span>Espacio Jeans</span>
              <span className="text-[9px] tracking-[0.1em] uppercase bg-foreground text-background px-2 py-0.5 rounded-full font-semibold animate-pulse">
                New
              </span>
            </Link>
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
};

export default MobileMenu;
