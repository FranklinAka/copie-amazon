# Back‑Office E‑commerce — Blueprint & Plan

Ce document regroupe l’architecture, la sécurité, les modules et le plan d’implémentation du back‑office (admin + API) pour votre boutique.

## 1) Objectif et périmètre

- Back‑office e‑commerce sécurisé, non indexé, séparé de la boutique publique (ce dépôt).
- Rôles/permissions (RBAC), 2FA, audit des actions, imports/exports, factures PDF, dashboard.

## 2) Schéma d’URL recommandé

- `https://www.monsite.com/` → Front public (cette boutique JS)
- `https://www.monsite.com/admin` → Interface d’administration (SSR Blade)
- `https://www.monsite.com/api/admin` → API JSON sécurisée (Sanctum)

Voir `docs/nginx.example.conf` pour un mapping d’hôtes + `robots.txt` pour noindex.

## 3) Stack

- Backend: Laravel 11 (PHP 8.2+) + MySQL 8
- Packages: Sanctum (auth API), spatie/laravel-permission (RBAC), barryvdh/laravel-dompdf (PDF), maatwebsite/excel (exports), spatie/laravel-activitylog (audit), intervention/image (médias)
- Admin: Blade + Tailwind CSS
- Sécurité: Argon2id, CSRF (web), rate-limit, CSP/HSTS, cookies sécurisés, noindex admin/API

## 4) Données (résumé)

- Products: sku, title, slug, price_ht (FCFA), tva_rate, stock, status, etc.
- Orders: number, totaux (HT/TVA/TTC), status (pending/paid/shipped/delivered/cancelled/refunded), adresses JSON
- OrderItems: order_id, product_id, unit_price_ht, tva_rate, quantity
- Invoices: order_id, pdf_path, number (optionnel au départ)

## 5) Modules

- Catalogue produits (CRUD, upload images, variations ultérieurement)
- Commandes (workflow statut, génération facture PDF)
- Dashboard (KPI, top produits, alertes stock)
- Import produits (depuis JSON), Export CSV/XLSX
- Audit (journalisation actions clés)

## 6) API Admin (exemples)

- `POST /api/admin/login` → token Sanctum
- `GET /api/admin/products` (recherche/pagination)
- `POST /api/admin/products` (créer)
- `GET /api/admin/products/{id}` (lire)
- `PUT /api/admin/products/{id}` (mettre à jour)
- `DELETE /api/admin/products/{id}` (supprimer)
- `POST /api/admin/products/{id}/stock` (ajustement ±delta)
- `GET /api/admin/orders`, `GET /api/admin/orders/{id}`
- `PATCH /api/admin/orders/{id}/status`
- `POST /api/admin/orders/{id}/invoice` (PDF)

## 7) Sécurité & Nginx

- Admin/API sous chemins dédiés, protégés, et noindex.
- Rate limiting sur login, HSTS, CSP, headers durcis.
- Voir `docs/nginx.example.conf` et `robots.txt` à la racine (déjà ajouté).

## 8) Intégration avec le front actuel

- Le front actuel charge encore `backend/products.json` (offline/dev) et peut basculer plus tard vers une API publique read‑only.
- Un client API est préparé (voir `scripts/api/adminClient.js`) pour intégrer l’API Admin progressivement (lecture/CRUD) sans casser le front actuel.

## 9) Déploiement

- Config `.env` (MySQL, Sanctum, CORS si nécessaire)
- `php artisan migrate` puis `php artisan import:products` (commande artisan custom)
- Caches Laravel: `config:cache`, `route:cache`
- Nginx: redirection 80→443, HSTS, mapping des 3 zones

## 10) Étapes suivantes

1. Créer le projet Laravel côté serveur (voir `docs/LARAVEL_SETUP.md`).
2. Installer les packages et coller les fichiers fournis (contrôleurs/routes/vues).
3. Créer un utilisateur admin et lui attribuer un rôle `SuperAdmin`.
4. Tester `/admin` (CRUD Produits) et `/api/admin` (login + endpoints protégés).
5. Brancher progressivement la vitrine JS sur l’API.