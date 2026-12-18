import type { AppDictionary } from "@/lib/i18n/dictionaries";

export type NavSectionKey = keyof AppDictionary["navSections"];
export type NavLabelKey = keyof AppDictionary["nav"];

export interface NavSubItem {
  labelKey: NavLabelKey;
  href?: string;
  upcoming?: boolean;
}

export type NavIconType =
  | "dashboard"
  | "analytics"
  | "stocks"
  | "movements"
  | "purchases"
  | "sales"
  | "warehouses"
  | "orders"
  | "shipping"
  | "inventories"
  | "tiers"
  | "reports"
  | "users"
  | "settings";

export interface NavItem {
  id: string;
  labelKey: NavLabelKey;
  href?: string;
  icon: NavIconType;
  badge?: string;
  upcoming?: boolean;
  subItems?: NavSubItem[];
}

export interface NavSection {
  id: string;
  titleKey: NavSectionKey;
  items: NavItem[];
}

export const SIDEBAR_NAV_SECTIONS: NavSection[] = [
  {
    id: "overview",
    titleKey: "overview",
    items: [
      {
        id: "dashboard",
        labelKey: "dashboard",
        href: "/dashboard",
        icon: "dashboard",
      },
      {
        id: "analytics",
        labelKey: "analytics",
        icon: "analytics",
        upcoming: true,
      },
    ],
  },
  {
    id: "operations",
    titleKey: "operations",
    items: [
      {
        id: "stocks",
        labelKey: "stocksCatalog",
        icon: "stocks",
        subItems: [
          { labelKey: "stocksArticles", href: "/stocks/articles" },
          { labelKey: "stocksCategories", href: "/stocks/categories" },
          { labelKey: "stocksLots", href: "/stocks/lots" },
        ],
      },
      {
        id: "purchases",
        labelKey: "procurementInbound",
        icon: "purchases",
        subItems: [
          { labelKey: "purchasesOrders", href: "/achats/commandes" },
          { labelKey: "purchasesReceipts", href: "/achats/receptions" },
        ],
      },
      {
        id: "warehouses",
        labelKey: "warehousesLocations",
        href: "/entrepots",
        icon: "warehouses",
      },
      {
        id: "movements",
        labelKey: "movementsTransfers",
        href: "/mouvements",
        icon: "movements",
      },
      {
        id: "inventories",
        labelKey: "stocktaking",
        href: "/inventaires",
        icon: "inventories",
      },
      {
        id: "orders-sales",
        labelKey: "ordersSales",
        icon: "sales",
        badge: "3",
        subItems: [
          { labelKey: "salesInvoices", href: "/ventes/factures" },
          { labelKey: "salesPayments", href: "/ventes/paiements" },
          { labelKey: "ordersCustomers", href: "/commandes" },
        ],
      },
      {
        id: "shipping-returns",
        labelKey: "shippingDeliveryReturns",
        icon: "shipping",
        subItems: [
          { labelKey: "ordersDeliveries", href: "/commandes/livraisons" },
          { labelKey: "ordersRoutes", href: "/commandes/tournees" },
          { labelKey: "ordersDrivers", href: "/commandes/livreurs" },
          { labelKey: "ordersReturns", href: "/commandes/retours" },
          { labelKey: "pickingPacking", upcoming: true },
        ],
      },
    ],
  },
  {
    id: "management",
    titleKey: "management",
    items: [
      {
        id: "tiers",
        labelKey: "suppliersCustomers",
        icon: "tiers",
        subItems: [
          { labelKey: "purchasesSuppliers", href: "/achats/fournisseurs" },
          { labelKey: "salesClients", href: "/ventes/clients" },
        ],
      },
      {
        id: "reports",
        labelKey: "reports",
        href: "/rapports",
        icon: "reports",
      },
      {
        id: "users",
        labelKey: "userManagement",
        icon: "users",
        upcoming: true,
      },
      {
        id: "settings",
        labelKey: "settings",
        href: "/parametres",
        icon: "settings",
      },
    ],
  },
];

export const SIDEBAR_NAV_ITEMS: NavItem[] = SIDEBAR_NAV_SECTIONS.flatMap(
  (section) => section.items
);
