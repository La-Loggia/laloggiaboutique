# Architecture rules

- Keep hamburger navigation grouped in the shared MobileMenu with one expanded group at a time; hiding a menu entry must not disable its catalog route or modify products.

- Resolve staff permissions from the protected user_roles table, never from browser storage or user metadata; read-only staff must be denied writes by the database as well as the UI.
- Username-only staff login uses a normalized synthetic auth address and a unique protected profiles username; existing email admin login remains available.
- OwnerAccess keeps read-only staff out of owner management screens while preserving signed-out owner access; product RPCs independently reject reader sessions before any side effect.
- Use the shared MobileProductGallery in clothing and bag viewers; it keeps mobile scrolling, enlargement, and the current WhatsApp image consistent without changing desktop galleries.
- Store product names independently of captions; optional names preserve existing catalog data and outfit brand rules.
- Keep the interest cart local to the browser, deduplicate by product ID, and revalidate active non-deleted products before offering its combined WhatsApp link; it is not a checkout.