"use client";

import { useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { signOut } from "next-auth/react";

import { cn } from "@/shared/utils";
import { useAuth } from "@/presentation/hooks/use-auth";
import { useSidebarStore } from "@/shared/stores";

import { Avatar, AvatarFallback } from "@/presentation/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/presentation/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/presentation/components/ui/tooltip";

import { navCategories, NavItem } from "./NavCategories";

import en from "@/messages/en.json";
import am from "@/messages/am.json";
import or from "@/messages/or.json";
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
} from "lucide-react";

type Locale = "en" | "am" | "or";
const messages = { en, am, or };

export function AppSidebar() {
  const pathname = usePathname();
  const params = useParams();
  const rawLocale = Array.isArray(params.locale)
    ? params.locale[0]
    : params.locale;
  const locale: Locale =
    rawLocale === "am" ? "am" : rawLocale === "or" ? "or" : "en";
  const t = messages[locale];

  const { user, hasPermission, isSuperAdmin } = useAuth();
  const { isCollapsed, toggle } = useSidebarStore();
  const [collapsedCategories, setCollapsedCategories] = useState<
    Record<string, boolean>
  >({});
  const [search, setSearch] = useState("");

  const toggleCategory = useCallback((labelKey: string) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [labelKey]: !prev[labelKey],
    }));
  }, []);

  const filteredCategories = useMemo(() => {
    return navCategories
      .map((cat) => ({
        ...cat,
        items: cat.items.filter((item) => {
          if (
            !isSuperAdmin &&
            item.permission &&
            !hasPermission(item.permission)
          ) {
            return false;
          }

          // 🔍 search filter
          const label = t.sidebar[item.labelKey] || item.labelKey;
          return label.toLowerCase().includes(search.toLowerCase());
        }),
      }))
      .filter((cat) => cat.items.length > 0);
  }, [isSuperAdmin, hasPermission, search, t]);

  const initials = user
    ? `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase()
    : "U";

  const handleLogout = async () => {
    await signOut({ callbackUrl: `/${locale}/login` });
  };

  const renderNavLink = (item: NavItem, opts?: { branchItem?: boolean }) => {
    const branchItem = opts?.branchItem;
    const isActive =
      pathname === `/${locale}${item.href}` ||
      pathname.startsWith(`/${locale}${item.href}/`);
    const Icon = item.icon;
    return (
      <Link
        href={`/${locale}${item.href}`}
        className={cn(
          "relative flex items-center rounded-md transition-colors duration-100",
          isCollapsed
            ? "justify-center w-11 h-11 mx-auto"
            : "gap-2.5 px-2.5 py-2",
          isActive
            ? "bg-sidebar-accent text-primary font-semibold shadow-sm ring-1 ring-primary/10"
            : "text-foreground/70 hover:bg-sidebar-accent hover:text-foreground",
          !isCollapsed &&
            isActive &&
            "before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:h-5 before:w-0.5 before:rounded-full before:bg-primary",
        )}
      >
        <Icon
          className={cn(
            "shrink-0 h-[18px] w-[18px]",
            isActive ? "text-primary" : "text-muted-foreground",
          )}
        />
        {!isCollapsed && (
          <span className="text-[13px] truncate">
            {t.sidebar[item.labelKey] || item.labelKey}
          </span>
        )}
      </Link>
    );
  };

  return (
    <aside
      className={cn(
        "flex h-full shrink-0 flex-col border-r border-sidebar-border bg-gradient-to-b from-sidebar via-sidebar to-sidebar-accent/25 transition-[width] duration-200 ease-out overflow-hidden shadow-[2px_0_24px_-12px_rgba(15,23,42,0.12)] dark:shadow-[2px_0_24px_-12px_rgba(0,0,0,0.35)]",
        isCollapsed ? "w-[68px]" : "w-64",
      )}
    >
      {/* Brand */}
      <div
        className={cn(
          "flex h-12 shrink-0 items-center border-b border-sidebar-border",
          isCollapsed ? "justify-center px-2" : "px-4 gap-2.5",
        )}
      >
        {!isCollapsed ? (
          <>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground text-sm shadow-sm ring-2 ring-primary/20">
              🌿
            </div>
            <span className="text-sm font-semibold tracking-tight text-sidebar-foreground truncate flex-1">
              Ethiopian FMS
            </span>
            <button
              onClick={toggle}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded hover:bg-accent text-muted-foreground transition-colors"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          </>
        ) : (
          <button
            onClick={toggle}
            className="flex h-8 w-8 items-center justify-center rounded hover:bg-accent text-muted-foreground transition-colors"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        )}
      </div>

      {!isCollapsed && (
        <div className="px-3 py-2 border-b border-sidebar-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-3 rounded-md bg-sidebar-accent text-sm outline-none border border-transparent focus:border-primary/30 focus:ring-1 focus:ring-primary/20 transition"
            />
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto fluent-scroll py-2">
        <div className={cn("space-y-1", isCollapsed ? "px-2" : "px-3")}>
          {filteredCategories.map((cat) => {
            const isCatCollapsed = !!collapsedCategories[cat.labelKey];
            const showHeader = cat.labelKey !== "main";
            return (
              <div key={cat.labelKey}>
                {showHeader && !isCollapsed && (
                  <button
                    type="button"
                    onClick={() =>
                      cat.collapsible && toggleCategory(cat.labelKey)
                    }
                    className={cn(
                      "flex w-full items-center gap-2 rounded-md pt-4 pb-1.5 px-2.5 -mx-0.5",
                      cat.collapsible &&
                        "cursor-pointer hover:bg-sidebar-accent/60 transition-colors",
                    )}
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/80 flex-1 text-left">
                      {t.sidebar[cat.labelKey] || cat.labelKey}
                    </span>
                    {cat.collapsible && (
                      <ChevronRight
                        className={cn(
                          "h-3.5 w-3.5 text-muted-foreground/70 shrink-0 transition-transform duration-200 ease-out",
                          !isCatCollapsed && "rotate-90",
                        )}
                        aria-hidden
                      />
                    )}
                  </button>
                )}
                <div
                  className={cn(
                    "overflow-hidden transition-all duration-200 ease-out",
                    showHeader && isCatCollapsed && !isCollapsed
                      ? "max-h-0 opacity-0 pointer-events-none"
                      : "max-h-[1200px] opacity-100",
                  )}
                >
                  {showHeader && cat.collapsible && !isCollapsed ? (
                    <div className="flex gap-1.5 pl-1">
                      <div
                        className="flex w-[15px] shrink-0 flex-col items-center py-0.5 select-none"
                        aria-hidden
                      >
                        <ChevronDown className="h-3 w-3 text-primary/50 drop-shadow-sm" />
                        <div className="my-0.5 w-px flex-1 min-h-[8px] bg-gradient-to-b from-primary/35 via-sidebar-border to-primary/35" />
                        <ChevronUp className="h-3 w-3 text-primary/50 drop-shadow-sm" />
                      </div>
                      <ul className="min-w-0 flex-1 space-y-1 pb-1">
                        {cat.items.map((item, idx) => (
                          <li
                            key={item.href}
                            className="flex items-stretch gap-1.5 group/row"
                          >
                            <div className="flex w-2 shrink-0 flex-col items-end justify-center">
                              <span
                                className={cn(
                                  "block h-px w-full max-w-[10px] rounded-full bg-sidebar-border transition-colors group-hover/row:bg-primary/35",
                                  idx === 0 && "mt-0.5",
                                )}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              {renderNavLink(item, { branchItem: true })}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <ul className="space-y-0.5">
                      {cat.items.map((item) => (
                        <li key={item.href}>
                          {isCollapsed ? (
                            <Tooltip>
                              <TooltipTrigger
                                render={<span className="block" />}
                              />
                              <TooltipContent side="right" sideOffset={8}>
                                {t.sidebar[item.labelKey] || item.labelKey}
                              </TooltipContent>
                              {renderNavLink(item)}
                            </Tooltip>
                          ) : (
                            renderNavLink(item)
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-sidebar-border p-2">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                className={cn(
                  "flex w-full items-center rounded transition-colors hover:bg-accent",
                  isCollapsed
                    ? "justify-center w-10 h-10 mx-auto"
                    : "gap-2.5 px-2 py-1.5",
                )}
              />
            }
          >
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarFallback className="bg-primary/10 text-[11px] font-semibold text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            {!isCollapsed && (
              <div className="flex flex-col items-start min-w-0 flex-1">
                <span className="truncate text-[13px] font-medium text-sidebar-foreground leading-tight">
                  {user?.firstName} {user?.lastName}
                </span>
                <span className="truncate text-[11px] text-muted-foreground leading-tight">
                  {user?.email}
                </span>
              </div>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side={isCollapsed ? "right" : "top"}
            align="start"
            className="w-56"
          >
            <div className="px-2 py-1.5">
              <p className="text-sm font-medium">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              render={<Link href="/settings" />}
              className="flex items-center gap-2"
            >
              <Settings className="h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              className="text-destructive focus:text-destructive"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}
