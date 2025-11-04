
# YggList — Protótipo v1.1
- Branding verde inspirado em Yggdrasil (ícone com “raízes-circuito”).
- Drawer (menu lateral) com navegação e configurações básicas.
- **Início**: saudação diária, geolocalização (opcional), clima (Open-Meteo) e feriados BR (Nager.Date).
- **Listas**: autocomplete, categorias, kcal/100g, último preço, botão **Compra finalizada** (salva).
- **Relatórios**: por categoria e por mês (a partir das compras finalizadas).
- Persistência local via `localStorage`. v2 migrará para Firebase.

## Build
npm install
npm run dev
npm run build

## Deploy na Vercel
Framework: Vite • Build: `npm run build` • Output: `dist`
