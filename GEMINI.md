# GEMINI.md — Mémoire & Guide de Référence AZEE Management

Ce document sert de référence technique et fonctionnelle permanente pour comprendre, maintenir et faire évoluer l'application **AZEE Management** dans toute future session.

---

## 1. Présentation de l'application

**AZEE Management** est une application SaaS de **facturation, gestion des stocks multi-entrepôts (WMS) et suivi logistique** conçue pour les PME, grossistes et distributeurs en Afrique (contexte FCFA / XOF, valorisation OHADA CUMP, paiements Mobile Money / espèces à la livraison COD, relances WhatsApp).

- **État actuel** : Interface complète et interactive fonctionnant sur des jeux de données réalistes (`src/data/mock-*.ts`) avec état client partagé via React Context (`src/providers/*`) et persistance locale (`localStorage`) pour le thème, la langue, la session utilisateur, le profil administrateur et les paramètres d'entreprise.
- **Intégration cible** : Backend Supabase (Postgres, Auth, RLS, Realtime), projet Supabase actif connecté via MCP (`supabase_mcp`, ID : `rjbmjacnpkrkwfbhvyhq`, région `eu-west-1`).

---

## 2. Fonctionnalités implémentées

### A. Vue d'ensemble (`OVERVIEW`)
- **Tableau de bord** (`/`, `/dashboard`) :
  - Bannière opérationnelle (`HeroBanner`) avec accueil personnalisé selon l'utilisateur connecté, date/heure côté client et sélecteur d'entrepôt.
  - 4 cartes KPI en FCFA (`StatCard`) avec montant sur une ligne (`whitespace-nowrap`) et polarité sémantique des variations.
  - Tableau des factures récentes (`RecentInvoicesTable`), modale de détail (`InvoiceDetailModal`) et modale de création rapide de facture (`NewInvoiceModal`).
  - Graphiques Recharts adaptatifs Dark/Light (`RevenueAreaChart`, `DistributionDonutChart`), Top 5 des articles mouvementés (`TopProductsCard`), état des entrepôts, alertes prioritaires et derniers mouvements (`RightRailWidgets`).
- **Analytique** : marqué *Bientôt / Soon* (`upcoming: true`, non cliquable).

### B. Opérations Entrepôt (`WAREHOUSE OPERATIONS`)
- **Stocks & Produits** (`/stocks`, `/stocks/articles`, `/stocks/categories`, `/stocks/lots`) :
  - Catalogue articles avec recherche, filtres, tiroir de détail et saisie de mouvement rapide (`ArticleDetailDrawer`), création d'article (`ArticleFormModal`), gestion des catégories (`CategoriesView`) et suivi des lots avec dates de péremption (`LotsView`).
  - **Importation en masse par Excel** (`ExcelImportModal` + `src/lib/excel-stock-import.ts`) : lecture `.xlsx` / `.xls`, téléchargement de modèle vierge AZEE, détection des doublons de référence, validation des champs obligatoires et aperçu avant confirmation (sans génération automatique d'entrée en stock).
- **Achats & Réceptions** (`/achats`, `/achats/commandes`, `/achats/receptions`) :
  - Commandes fournisseurs (`ACH-`) et réceptions sur bon de livraison (`BL-`) avec contrôle qualité (conforme / écart).
- **Entrepôts & Zones** (`/entrepots`) :
  - Gestion multi-entrepôts, calcul d'occupation (%), statuts (`opérationnel`, `maintenance`) et typologie de zones (`stockage`, `réception`, `quarantaine`, `transit`).
- **Mouvements & Transferts** (`/mouvements`) :
  - Registre immuable des mouvements (`ENT-`, `SOR-`, `TRF-`, `AJU-`) avec opérateur, lot, entrepôt, coût unitaire et document lié.
- **Inventaires & Comptage** (`/inventaires`) :
  - Sessions d'inventaire (`INV-`), saisie des quantités comptées, calcul des écarts et clôture.
- **Commandes & Ventes** (`/ventes`, `/ventes/factures`, `/ventes/paiements`, `/commandes`) :
  - Factures (`FAC-`), encaissements (`PAY-` : Wave, Orange Money, espèces COD, virement, chèque), commandes clients (`CMD-`) avec réservation de stock et génération de facture.
- **Expéditions & Retours** (`/commandes/livraisons`, `/commandes/tournees`, `/commandes/livreurs`, `/commandes/retours`) :
  - Suivi des livraisons (`LIV-`), dispatching en tournées, gestion des livreurs et traitement des retours (`RET-`).
  - **Picking & Packing** : marqué *Bientôt / Soon* (`upcoming: true`, non cliquable).

### C. Gestion (`MANAGEMENT`), Administration & Authentification
- **Fournisseurs & Clients** (`/achats/fournisseurs`, `/ventes/clients`) :
  - Annuaire fournisseurs (`FRN-`), suivi clients (`CLT-`), plafonds et utilisation du crédit, encours, factures en retard et relance WhatsApp, avec modales d'ajout.
- **Rapports & Exports Financiers** (`/rapports`) :
  - Synthèse 6 mois (ventes cumulées, marge brute, valorisation stock CUMP, taux de recouvrement), graphique comparatif Ventes vs Achats, balance âgée des créances clients et centre d'exports **Excel (`.xlsx`)** et **CSV** (Factures, Stock CUMP, Mouvements, Créances clients).
- **Paramètres de l'organisation** (`/parametres`) :
  - 4 onglets synchronisés via `AuthSessionProvider` (`localStorage` `azee-org-settings`) : **Entreprise & Devise** (NINEA/RCCM, devise `XOF (FCFA)`, TVA `18 %`, valorisation CUMP OHADA), **Langue & Affichage** (`FR / EN`, `Dark / Light`), **Numérotation & Stock** (bascule stock négatif, seuil par défaut, séquences `FAC-2026-` à `INV-2026-`) et **Alertes & Notifications**.
- **Espace Administrateur & Profil** (`/profil`) :
  - Accessible depuis le menu utilisateur de la `Topbar` (`Mon profil`). Permet d'éditer l'identité du compte (`AuthSessionProvider`), de changer de mot de passe, de consulter la session active, la matrice des droits et le journal récent d'administration.
- **Connexion / Déconnexion** (`/connexion`) :
  - Portail autonome hors `AppShell` avec formulaire e-mail/mot de passe, affichage/masquage, accès rapide aux comptes de démonstration (`Malick Diop — Administrateur`, `Awa Ndiaye — Responsable Entrepôt`), sélecteur `FR / EN` et `Dark / Light`.
  - Cliquer sur **Déconnexion** dans le menu utilisateur (ou sur `/profil`) déconnecte la session (`azee-auth-session = "signed_out"`) et redirige vers `/connexion` ; `AppShell` protège les routes internes côté client.
- **Utilisateurs & Rôles** : marqué *Bientôt / Soon* (`upcoming: true`, non cliquable dans la sidebar).

---

## 3. Structure des fichiers

```text
azee-management-tools/
├── .agents/rules/
│   └── azee-design-system.md          # Règle obligatoire du Design System AZEE
├── GEMINI.md                          # Présent guide de référence du projet
├── package.json                       # Dépendances et scripts npm
├── tailwind.config.ts                 # Tokens CSS sémantiques, polices, rayons
├── tsconfig.json                      # TypeScript strict + alias @/* -> ./src/*
├── stock.ts                           # Types de base StockArticle / StockMovementRecord (réimportés par src/types/stock.ts)
└── src/
    ├── app/
    │   ├── layout.tsx                 # Polices Inter/JetBrains Mono, script pré-hydratation thème/langue, Providers globaux
    │   ├── globals.css                # Variables CSS .dark / .light, .azee-card, animations
    │   ├── page.tsx                   # Route / (Dashboard)
    │   ├── dashboard/page.tsx         # Alias /dashboard
    │   ├── connexion/page.tsx         # Portail d'authentification /connexion
    │   ├── profil/page.tsx            # Page Administrateur /profil
    │   ├── stocks/                    # layout.tsx, page.tsx, articles/, categories/, lots/
    │   ├── achats/                    # layout.tsx, page.tsx, commandes/, receptions/, fournisseurs/
    │   ├── entrepots/page.tsx         # /entrepots
    │   ├── mouvements/page.tsx        # /mouvements
    │   ├── inventaires/page.tsx       # /inventaires
    │   ├── ventes/                    # page.tsx, factures/, paiements/, clients/
    │   ├── commandes/                 # layout.tsx, page.tsx, livraisons/, tournees/, livreurs/, retours/
    │   ├── rapports/page.tsx          # /rapports
    │   └── parametres/page.tsx        # /parametres
    ├── config/
    │   └── navigation.ts              # SIDEBAR_NAV_SECTIONS (3 sections, sous-menus, badges upcoming)
    ├── providers/
    │   ├── AppPreferencesProvider.tsx # Langue FR/EN, thème dark/light, dictionnaire t
    │   ├── AuthSessionProvider.tsx    # Session auth, profil admin, orgSettings, auditTrail
    │   ├── StockStoreProvider.tsx     # État catalogue articles, lots, import Excel, mouvements
    │   ├── ProcurementStoreProvider.tsx
    │   ├── SalesStoreProvider.tsx
    │   └── LogisticsStoreProvider.tsx
    ├── components/
    │   ├── layout/                    # AppShell, Sidebar, Topbar, MobileBottomNav, AzeeLogo, ComingSoonPage
    │   ├── dashboard/                 # DashboardView, HeroBanner, StatCard, RevenueAreaChart, DistributionDonutChart, RecentInvoicesTable, InvoiceDetailModal, NewInvoiceModal, InvoiceStatusBadge, TopProductsCard, RightRailWidgets
    │   ├── stocks/                    # ArticlesView, CategoriesView, LotsView, ExcelImportModal, ArticleDetailDrawer, ArticleFormModal, StockBadges, StockKpiCard, StocksSubNav
    │   ├── procurement/               # PurchaseOrdersView, GoodsReceiptsView, ProcurementBadges, ProcurementSubNav
    │   ├── warehouses/                # WarehousesView, WarehouseBadges
    │   ├── movements/                 # MovementsView, MovementTypeBadge
    │   ├── inventories/               # InventoriesView, InventoryStatusBadge
    │   ├── sales/                     # InvoicesView, PaymentsView, SalesOrdersView, SalesBadges, SalesSubNav
    │   ├── logistics/                 # DeliveriesView, RoutesView, DriversView, ReturnsView, LogisticsBadges, ShippingSubNav
    │   ├── partners/                  # SuppliersView, CustomersView, PartnersSubNav
    │   ├── reports/                   # ReportsView
    │   ├── settings/                  # SettingsView
    │   ├── profile/                   # AdminProfileView
    │   └── auth/                      # LoginView
    ├── data/                          # Jeux de données de démonstration par domaine (mock-*.ts)
    ├── lib/
    │   ├── i18n/dictionaries.ts       # Dictionnaires typés FR et EN (as const)
    │   ├── format.ts                  # formatFCFA, formatDateFR, formatNumber, formatPercentDelta
    │   ├── excel-stock-import.ts      # Parseur/validateur Excel et générateur de modèle
    │   └── utils.ts                   # Helper cn()
    └── types/                         # Définitions TypeScript par domaine (*.ts)
```

---

## 4. Technologies utilisées

- **Framework** : Next.js `14.2.21` (App Router) & React `^18.3.1`
- **Langage** : TypeScript `^5.6.3` (`strict: true`, alias `@/*`)
- **Style & UI** : Tailwind CSS `^3.4.16` (`darkMode: ["class"]`), `clsx`, `tailwind-merge`, `lucide-react` `^0.468.0`
- **Graphiques & Exports** : `recharts` `^2.14.1`, `xlsx` `^0.18.5`
- **Typographie** : `Inter` (`font-sans`) & `JetBrains Mono` (`font-mono`) via `next/font/google`
- **Qualité** : ESLint (`eslint-config-next` `14.2.21`), `tsc --noEmit`

---

## 5. Décisions de design & instructions pour un futur modèle d'IA

1. **Règle de référence prioritaire** : Lire et appliquer systématiquement [azee-design-system.md](file:///c:/Users/HP/Documents/azee-management-tools/.agents/rules/azee-design-system.md) avant toute modification UI.
2. **Multilingue obligatoire (FR / EN)** :
   - Zéro texte visible codé en dur. Toute chaîne UI doit venir de `src/lib/i18n/dictionaries.ts` via `useAppPreferences().t`.
   - Attention TypeScript : `DICTIONARIES` utilise `as const`. Lorsqu'une chaîne issue de `t.*` initialise un `useState`, typer explicitement `useState<string>(...)` pour éviter un type littéral trop étroit.
3. **Thèmes Dark & Light via tokens sémantiques uniquement** :
   - Toujours utiliser `bg-background`, `bg-sidebar`, `bg-surface`, `bg-surface-raised`, `bg-surface-sunken`, `text-foreground`, `text-muted-foreground`, `border-border`, `border-border-strong`, `border-border-subtle`, `hover:bg-hover-overlay`, et pour Recharts `var(--chart-grid)`, `var(--chart-axis)`, `hsl(var(--surface))`, `hsl(var(--foreground))`.
   - Interdiction stricte d'écrire des couleurs sombres figées (`#07111F`, `#0C1B2E`, `border-white/[...]`).
4. **Architecture Shell & Providers** :
   - Tous les stores globaux (`AppPreferencesProvider`, `AuthSessionProvider`, `StockStoreProvider`, `ProcurementStoreProvider`, `SalesStoreProvider`, `LogisticsStoreProvider`) doivent rester montés dans `src/app/layout.tsx` (jamais uniquement sur une sous-page, sinon la navigation inter-modules déclenche une erreur de contexte).
   - Toute page applicative interne doit être enveloppée dans `AppShell`. Seules les pages publiques/auth (comme `/connexion`) vivent hors `AppShell`.
5. **Conventions métier & lisibilité** :
   - Montants en **FCFA** sans décimales via `formatFCFA(amount)`, avec `tabular-nums`, et sur une seule ligne (`whitespace-nowrap`) dans les cartes KPI.
   - Dates au format `JJ/MM/AAAA` via `formatDateFR()`.
   - Numéros de documents en `font-mono` avec préfixes normalisés (`FAC-`, `ENT-`, `SOR-`, `TRF-`, `AJU-`, `ACH-`, `BL-`, `CMD-`, `LIV-`, `RET-`, `INV-`, `PAY-`).
   - Les modules marqués `upcoming: true` dans `src/config/navigation.ts` restent désactivés avec le badge *Bientôt / Soon* tant qu'ils ne sont pas officiellement développés.
6. **Commandes de vérification sous Windows** :
   - Utiliser `npm.cmd` (car PowerShell bloque parfois `npm.ps1`).
   - **Toujours arrêter** un éventuel serveur `npm.cmd run dev` avant d'exécuter `npm.cmd run build` (sinon `.next` est verrouillé), puis le relancer après vérification.
   - Chaîne obligatoire avant clôture d'une tâche :
     1. `npm.cmd run typecheck` (`tsc --noEmit`)
     2. `npm.cmd run lint` (`next lint`)
     3. `npm.cmd run build` (`next build`)
