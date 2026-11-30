import { Link } from 'react-router-dom';
import MobileMenu from './MobileMenu';
import { InterestCartButton } from './InterestCart';

const Header = () => {
  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border/50">
      <div className="px-4 py-3 flex items-center justify-between">
        {/* Spacer for balance */}
        <InterestCartButton />
        
        {/* Logo centered */}
        <Link to="/" className="flex-1 text-center" aria-label="La Loggia · Inicio">
          <span className="block font-serif text-xl tracking-[0.3em] font-medium text-foreground">
            LA LOGGIA
          </span>
          <span className="block font-sans text-[10px] tracking-[0.2em] text-muted-foreground mt-0.5 uppercase">
            Altea · San Juan · Campello
          </span>
        </Link>
        
        {/* Hamburger menu */}
        <div>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
};

export default Header;
