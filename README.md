<div align="center">
  <img src="public/og-image.jpg" alt="KINETIX — Suplementos Originales & Combos en RD" width="100%" />

  <br />
  <br />

  <a href="https://inetix.vercel.app/">
    <img src="https://img.shields.io/badge/LIVE_DEMO-inetix.vercel.app-C8FF00?style=for-the-badge&logo=vercel&logoColor=0B0D10&labelColor=0B0D10" alt="Ver KINETIX en vivo" />
  </a>
  <img src="https://img.shields.io/badge/React-19-0B0D10?style=for-the-badge&logo=react&logoColor=C8FF00" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-0B0D10?style=for-the-badge&logo=typescript&logoColor=C8FF00" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-0B0D10?style=for-the-badge&logo=tailwindcss&logoColor=C8FF00" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Security-CSP_%2B_HSTS-0B0D10?style=for-the-badge&logo=shield&logoColor=C8FF00" alt="CSP & HSTS" />
</div>

---

## KINETIX — Tienda Multi-Marca de Suplementación Deportiva (RD)

E-commerce **Street-Performance Urbano** enfocado en conversión rápida para República Dominicana: catálogo multi-marca 100 % original, sinergia en vivo entre **Catálogo y Combos (−10 % / −15 %)**, suscripción mensual, cupón `KINETIX10` y checkout directo por formulario o WhatsApp.

### Funcionalidades Clave
- **Hero Urbano + Marquee Reactivo:** Tarjeta de producto con inclinación 3D, spotlight por cursor, micro-parallax vertical y ticker de marcas acelerado por la velocidad del scroll.
- **Filtro por Objetivo:** Acceso en 1 clic por meta (*Fuerza y Masa*, *Energía y Foco*, *Hidratación*, *Descanso y Sueño*).
- **Catálogo Multi-Marca (12 SKUs reales):** *Optimum Nutrition*, *MuscleTech*, *Dymatize*, *Isopure*, *Ghost Legend V4*, *Cellucor C4*, *NOW Foods* y *Nordic Naturals*, con selectores deslizantes de tamaño, precio odómetro animado y **vuelo físico al carrito (Fly-to-Bag)**.
- **Sinergia Catálogo ↔ Combos:** Barra de progreso en tiempo real (`2 prod −10%` · `3 prod −15% + Envío Gratis RD`), dock flotante inferior, 3 combos listos y mezclador personalizado `1 + 1 + 1`.
- **Bolsa Lateral & Checkout RD:** Envío gratis desde `RD$3,500`, cupón `KINETIX10`, upsell en 1 clic, pago contra entrega o transferencia y envío de orden estructurada a WhatsApp.

### Blindaje de Producción & Multi-Dispositivo
| Área | Implementación |
| --- | --- |
| **Seguridad HTTP** | `Content-Security-Policy` estricta, `HSTS` (2 años + preload), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `COOP` y `Permissions-Policy` en [vercel.json](vercel.json). |
| **SEO / Social / PWA** | Open Graph `1200×630` (`public/og-image.jpg`), Twitter Card, JSON-LD `Store`, `robots.txt`, `sitemap.xml`, `manifest.webmanifest` y `apple-touch-icon.png`. |
| **Resiliencia & A11y** | `ErrorBoundary` de recuperación, enlace *Saltar al contenido*, `prefers-reduced-motion` y navegación completa por teclado. |
| **Móvil, Tablet & Desktop** | Probado sin overflow horizontal en `360px`, `390px`, `768px`, `1024px`, `1440px` y `1920px`; `100dvh`, `safe-area-inset-bottom` y campos `16px` anti-zoom en iOS Safari. |

### Desarrollo Local
```bash
npm install
npm run dev      # http://localhost:3000
npm run lint     # tsc --noEmit
npm run build    # Bundle de producción (~99 kB JS gzip)
```
