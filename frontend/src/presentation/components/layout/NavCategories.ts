// app/presentation/........../NavCategories.ts
import {
  Users,
  Shield,
  Key,
  FileText,
  LayoutDashboard,
  Map,
  MapPin,
  Building2,
  Home,
  FlaskConical,
  Layers,
  Sprout,
  Sun,
  CalendarRange,
  Warehouse,
  Truck,
  Store,
} from "lucide-react";
import en from "@/messages/en.json";
type SidebarKey = keyof typeof en.sidebar;

export type NavItem = {
  labelKey: SidebarKey;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: string;
};

export type NavCategory = {
  labelKey: SidebarKey;
  collapsible?: boolean;
  items: NavItem[];
};

// ── Navigation definition with translation keys ───────────────────────────────
export const navCategories: NavCategory[] = [
  {
    labelKey: "main",
    items: [
      { labelKey: "dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    labelKey: "administration",
    collapsible: true,
    items: [
      {
        labelKey: "users",
        href: "/users",
        icon: Users,
        permission: "users:read",
      },
      {
        labelKey: "roles",
        href: "/roles",
        icon: Shield,
        permission: "roles:read",
      },
      {
        labelKey: "permissions",
        href: "/permissions",
        icon: Key,
        permission: "permissions:read",
      },
      {
        labelKey: "auditLogs",
        href: "/audit-logs",
        icon: FileText,
        permission: "audit:read",
      },
    ],
  },
  {
    labelKey: "geography",
    collapsible: true,
    items: [
      {
        labelKey: "regions",
        href: "/geography/regions",
        icon: Map,
        permission: "geography:read",
      },
      {
        labelKey: "zones",
        href: "/geography/zones",
        icon: MapPin,
        permission: "geography:read",
      },
      {
        labelKey: "woredas",
        href: "/geography/woredas",
        icon: Building2,
        permission: "geography:read",
      },
      {
        labelKey: "kebeles",
        href: "/geography/kebeles",
        icon: Home,
        permission: "geography:read",
      },
    ],
  },
  {
    labelKey: "masterData",
    collapsible: true,
    items: [
      {
        labelKey: "fertilizerTypes",
        href: "/master-data/fertilizer-types",
        icon: FlaskConical,
        permission: "master-data:read",
      },
      {
        labelKey: "cropCategories",
        href: "/master-data/crop-categories",
        icon: Layers,
        permission: "master-data:read",
      },
      {
        labelKey: "cropTypes",
        href: "/master-data/crop-types",
        icon: Sprout,
        permission: "master-data:read",
      },
      {
        labelKey: "seasons",
        href: "/master-data/seasons",
        icon: Sun,
        permission: "master-data:read",
      },
      {
        labelKey: "budgetYears",
        href: "/master-data/budget-years",
        icon: CalendarRange,
        permission: "master-data:read",
      },
      {
        labelKey: "unions",
        href: "/master-data/unions",
        icon: Warehouse,
        permission: "master-data:read",
      },
      {
        labelKey: "destinations",
        href: "/master-data/destinations",
        icon: Truck,
        permission: "master-data:read",
      },
      {
        labelKey: "cooperatives",
        href: "/master-data/cooperatives",
        icon: Store,
        permission: "master-data:read",
      },
    ],
  },
  {
    labelKey: "tracking",
    collapsible: true,
    items: [
      {
        labelKey: "track",
        href: "/tracking/track",
        icon: Map,
        permission: "geography:read",
      },
      {
        labelKey: "warehouses",
        href: "/warehouses",
        icon: Warehouse,
        permission: "warehouses:read",
      },
    ],
  },
];
