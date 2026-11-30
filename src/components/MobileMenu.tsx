import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, ChevronDown, ArrowUpRight, X } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetClose } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { brands, Brand } from '@/data/products';
import { getBrandDisplayName } from '@/lib/brandUtils';

const excludedFromMarcas: Brand[] = ['JOTT', 'RueMadam', 'Replay', 'RiveGauche'];
const marcasBrands = brands.filter(brand => !excludedFromMarcas.includes(brand));

const menuGroups = [
  {
    id: 'ropa', label: 'Ropa', links: [
      { label: 'Camisetas', to: '/camisetas' },
      { label: 'Espacio Jeans', to: '/espacio-jeans' },
    ],
  },
  {
    id: 'bolsos', label: 'Bolsos', links: [
      { label: 'Todos los bolsos', to: '/bolsos' },
      { label: 'Rue Madam', to: '/bolsos/rue-madam' },
      { label: 'Replay', to: '/bolsos/replay' },
      { label: 'Rive Gauche', to: '/bolsos/rive-gauche' },
    ],
  },
  {
    id: 'marcas', label: 'Marcas', links: marcasBrands.map(brand => ({
      label: getBrandDisplayName(brand), to: `/marca/${brand.toLowerCase()}`,
    })),
  },
];

const MobileMenu = () => {
  const [open, setOpen] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setExpandedSection(null);
  };
  const handleLinkClick = () => onOpenChange(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="hover:bg-transparent hover:text-muted-foreground" aria-label="Abrir menú">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        aria-describedby={undefined}
        className="flex h-[100dvh] w-full flex-col gap-0 border-0 bg-background p-0 shadow-none sm:max-w-xl [&>button]:hidden motion-reduce:animate-none motion-reduce:transition-none"
      >
        <SheetTitle className="sr-only">Menú de navegación</SheetTitle>
        <div className="flex shrink-0 items-center justify-between px-7 pb-4 pt-6 sm:px-12">
          <Link to="/" onClick={handleLinkClick} className="font-serif text-sm text-muted-foreground" aria-label="La Loggia · Inicio">
            LA LOGGIA
          </Link>
          <SheetClose asChild>
            <Button variant="ghost" size="icon" aria-label="Cerrar menú" className="-mr-2 hover:bg-transparent hover:text-muted-foreground [&_svg]:size-6">
              <X strokeWidth={1.25} />
            </Button>
          </SheetClose>
        </div>
        <nav aria-label="Navegación principal" className="flex min-h-0 flex-1 flex-col overflow-y-auto px-7 pb-8 pt-5 sm:px-12 sm:pt-10">
          <div className="space-y-5 sm:space-y-7">
            {menuGroups.map(group => {
              const expanded = expandedSection === group.id;
              return (
                <div key={group.id}>
                  <Button
                    variant="ghost"
                    aria-expanded={expanded}
                    aria-controls={`menu-${group.id}`}
                    onClick={() => setExpandedSection(expanded ? null : group.id)}
                    className="h-auto min-h-16 w-full justify-between gap-4 rounded-none px-0 py-2 font-serif text-[38px] font-normal uppercase tracking-normal hover:bg-transparent hover:text-muted-foreground sm:text-[46px] [&_svg]:size-5"
                  >
                    {group.label}
                    <ChevronDown strokeWidth={1.2} className={`transition-transform duration-300 motion-reduce:transition-none ${expanded ? 'rotate-180' : ''}`} />
                  </Button>
                  <div id={`menu-${group.id}`} hidden={!expanded} className="pb-2 pt-3">
                    <div className="grid grid-cols-2 gap-x-5 gap-y-1 border-l border-border pl-4">
                      {group.links.map(link => (
                        <Link key={link.to} to={link.to} onClick={handleLinkClick} className="flex min-h-11 items-center py-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline focus-visible:outline-1 focus-visible:outline-ring">
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <Link to="/outfits" onClick={handleLinkClick} className="mt-8 flex items-center justify-between gap-4 border-t border-border py-6 text-foreground sm:mt-10">
            <span className="font-serif text-[34px] italic sm:text-[40px]">Inspírate</span>
            <ArrowUpRight className="h-6 w-6 shrink-0" strokeWidth={1.2} />
          </Link>
          <div className="mt-auto flex justify-end pt-12">
            <Link to="/moda-italiana-mujer-alicante" onClick={handleLinkClick} className="max-w-full py-2 text-[10px] text-muted-foreground transition-colors hover:text-foreground">
              Moda italiana Alicante
            </Link>
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
};

export default MobileMenu;
