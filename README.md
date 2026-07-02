# Friseursalon Image — Pforzheim

Landingpage für den Herrenfriseur & Barbier **Friseursalon Image**
(Inh. Gökkan Baskas), Christophallee 4, 75177 Pforzheim.

Modernes, dunkles Barber-Design (Warmschwarz + Gold), Fokus auf Walk-in
und Telefonkontakt. Single-Page, statisch, ohne Backend.

## Stack
- [Astro 5](https://astro.build) (statisch)
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Selbst-gehostete Fonts via Fontsource (Oswald + Manrope) — DSGVO-freundlich
- Deploy: Netlify

## Entwicklung
```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # -> dist/
npm run preview
```

## Bilder
Liegen in `public/images/` (selbst gehostet). Aktuell lizenzfreie
Stock-Barbershop-Fotos — vor der finalen Schaltung durch echte Salon-Fotos
ersetzen (siehe `TODO.md`).

## Offene Punkte
Siehe [`TODO.md`](./TODO.md) (Impressum, Datenschutz, echte Fotos, Preise).
