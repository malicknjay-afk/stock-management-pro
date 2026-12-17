---
trigger: always_on
description: Règles globales de design system, multilingue (FR/EN), modes clair/sombre, navigation accordéon, formatage FCFA et responsivité pour AZEE Management (Next.js 14 + Tailwind CSS).
---

# Règle Projet — Design System & Standards AZEE Management

Toutes les pages, composants et évolutions de ce projet doivent respecter strictement les standards suivants afin de garantir une cohérence visuelle, linguistique et fonctionnelle de niveau professionnel sur l'ensemble du SaaS **AZEE**.

---

## 1. Stack & Architecture Centralisée

- **Framework** : Next.js 14 (App Router), TypeScript strict (`strict: true`), Tailwind CSS (`darkMode: ["class"]`), `lucide-react`, `recharts`.
- **Provider global** : `AppPreferencesProvider` (`src/providers/AppPreferencesProvider.tsx`) monté dans `src/app/layout.tsx` centralise la langue (`locale`), le thème (`theme`) et le dictionnaire typé (`t`). Utiliser exclusivement le hook `useAppPreferences()`.
- **Shell applicatif** : Toute page interne doit être enveloppée dans `AppShell` (`src/components/layout/AppShell.tsx`) afin d'inclure la `Sidebar`, la `Topbar`, la `MobileBottomNav` et la transition de page `.azee-page-transition`.
- **Navigation** : Les routes et clés de libellés doivent rester alignées avec `src/config/navigation.ts`.

---

## 2. Multilingue Obligatoire (FR / EN)

- **Langues supportées** : Français (`fr`, par défaut) et Anglais (`en`), persistées dans `localStorage` (`azee-locale`) et synchronisées sur `<html lang>`.
- **Sélecteur accessible** : Intégré dans la `Topbar` (`FR | EN`) et opérationnel instantanément sans rechargement de page.
- **Zéro texte en dur** : Tout texte visible (titres, menus, sous-menus, boutons, libellés de formulaires, colonnes de tableaux, badges, notifications, états vides, messages d'erreur, descriptions de modules) doit provenir de `src/lib/i18n/dictionaries.ts` via `useAppPreferences().t`.
- **Formatage localisé** : Utiliser `formatNumber(value, locale)`, `formatPercentDelta(delta, locale)`, `formatFCFA(amount)` et `formatDateFR()` depuis `src/lib/format.ts`.

---

## 3. Modes d'Affichage (Dark Mode & Light Mode)

- **Deux thèmes officiels** : Mode sombre (`.dark`, par défaut — bleu nuit & émeraude) et mode clair (`.light` — fond ardoise clair & cartes blanches), persistés dans `localStorage` (`azee-theme`) avec script pré-hydratation dans `layout.tsx`.
- **Sélecteur accessible** : Bouton Soleil/Lune intégré dans la `Topbar`.
- **Tokens sémantiques obligatoires** (définis dans `src/app/globals.css` et `tailwind.config.ts`) :
  - Surfaces : `bg-background`, `bg-sidebar`, `bg-surface`, `bg-surface-raised`, `bg-surface-sunken`.
  - Textes : `text-foreground`, `text-muted-foreground` (contraste >= 4.5:1 dans les deux modes), `text-primary-foreground` sur les boutons `bg-primary`.
  - Bordures & survols : `border-border`, `border-border-strong`, `border-border-subtle`, `hover:bg-hover-overlay`.
  - Accents : `primary` (`#22C55E` sombre / `#16A34A` clair), `info`, `warning`, `danger`, `violet`.
  - Graphiques Recharts : utiliser `var(--chart-grid)`, `var(--chart-axis)`, `hsl(var(--surface))` et `hsl(var(--foreground))`.
- **Interdiction des couleurs figées** : Ne jamais utiliser de couleurs sombres codées en dur (`#07111F`, `#0C1B2E`, `#081526`, `border-white/[...]`) dans les nouveaux composants ; toujours passer par les tokens CSS ou les variantes `dark:`.

### Conventions stylistiques
- **Cartes** : Utiliser `.azee-card` (`rounded-card` 16 px, bordure 1 px, ombre adaptée au thème) et `.azee-card-hover`.
- **Typographie** : `Inter` (`font-sans`) pour l'UI, `JetBrains Mono` (`font-mono`) pour les numéros de documents (`FAC-`, `BL-`, `CMD-`, etc.) et références articles.
- **En-têtes de section** : Sur-titre en capitales espacées vertes (`text-[11px] font-bold uppercase tracking-[0.18em] text-primary`).

---

## 4. Menu Latéral, Sections & Dashboard WMS

- **Organisation en 3 sections** (`SIDEBAR_NAV_SECTIONS` dans `src/config/navigation.ts`) :
  1. `Vue d'ensemble` (`OVERVIEW`) : Tableau de bord, Analytique (*futur module*).
  2. `Opérations Entrepôt` (`WAREHOUSE OPERATIONS`) : Stocks & Produits, Achats & Réceptions, Entrepôts & Zones, Mouvements & Transferts, Inventaires & Comptage, Commandes & Ventes, Expéditions & Retours (incluant `Picking & Packing` en *futur module*).
  3. `Gestion` (`MANAGEMENT`) : Fournisseurs & Clients, Rapports, Utilisateurs & Rôles (*futur module*), Paramètres.
- **Futurs modules (`upcoming: true`)** : Les modules non encore développés doivent être affichés avec le badge `Bientôt` / `Soon` en état non cliquable (`aria-disabled="true"`) — ne jamais créer de liens morts ni de pages fictives.
- **Accordéon strict** : Un seul sous-menu peut être ouvert à la fois (`openMenuId: string | null`).
- **Animations fluides** : Ouverture et fermeture animées via transition CSS Grid (`grid-rows-[0fr]` <-> `grid-rows-[1fr]` + opacité, `duration-200 ease-out`).
- **Fermeture automatique** : Cliquer sur une option d'un sous-menu ou changer de route referme automatiquement le sous-menu ouvert (et ferme le tiroir sur mobile).
- **Mise en évidence** : L'élément parent de la route active affiche le dégradé émeraude et la barre verticale lumineuse à gauche ; le lien actif du sous-menu est mis en évidence (`bg-primary/15 text-primary`).
- **Transition de page** : Le contenu principal dans `AppShell` est animé via `.azee-page-transition` à chaque changement de route.
- **Hiérarchie du Dashboard (`DashboardView`)** : En-tête opérationnel (salut, entrepôt, période, action rapide) → `INDICATEURS CLÉS` (KPI pleine largeur) → `ACTIVITÉ OPÉRATIONNELLE & ALERTES` (factures/commandes, entrepôts, top articles, alertes prioritaires, mouvements récents) → `ANALYSE & TENDANCES` (graphiques).

---

## 5. Formatage Métier (FCFA, Dates, Statuts)

- **Montants** : En **FCFA** sans décimales via `formatFCFA(amount)` (ex. `250 000 FCFA`), avec `tabular-nums`.
- **Lisibilité des cartes KPI (`StatCard`)** :
  - Afficher le montant et l'unité `FCFA` sur **une seule ligne** (`whitespace-nowrap`).
  - Placer le badge de variation en haut à droite face à l'icône.
  - Respecter la polarité sémantique (`positiveIsGood: false` -> hausse en rouge).
- **Dates** : Format `JJ/MM/AAAA` via `formatDateFR()`.
- **Statuts de factures** : Toujours utiliser `InvoiceStatusBadge` (`payee` vert, `envoyee` orange, `brouillon` gris, `en_retard` rouge) avec contraste validé en clair et sombre.
- **Préfixes documentaires** : `FAC-`, `ENT-`, `SOR-`, `TRF-`, `AJU-`, `ACH-`, `BL-`, `CMD-`, `LIV-`, `RET-`, `INV-`.

---

## 6. Responsivité & Contrôles Qualité

- **Mobile-first (360 px -> 1440 px+)** : `overflow-x-hidden` sur le conteneur racine, cartes empilées sur `< md` pour les tableaux, cibles tactiles >= `44px` dans le menu mobile, barre basse `MobileBottomNav` sous `lg`.
- **Vérification obligatoire** : Avant de clôturer toute modification, exécuter `npm run typecheck`, `npm run lint` et `npm run build` sans erreur ni avertissement, puis vérifier le rendu dans les deux modes (clair/sombre) et les deux langues (FR/EN).
