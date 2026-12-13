import { Link, router, usePage } from "@inertiajs/react";
import {
    Activity,
    Bell,
    ChevronDown,
    ChevronRight,
    HelpCircle,
    LogOut,
    PanelLeftClose,
    PanelLeftOpen,
    Pin,
    PinOff,
    Search,
    Shield,
    SlidersHorizontal,
    User as UserIcon,
} from "lucide-react";
import * as React from "react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuAction,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { useIsMobile } from "@/hooks/use-mobile";
import { useMobileNavigation } from "@/hooks/use-mobile-navigation";
import {
    ALL_NAV_ITEMS,
    PINNED_NAV_ITEMS,
    SCROLLABLE_NAV_GROUPS,
    withClientQuery,
    type AlfaNavItem,
} from "@/lib/alfa-navigation";
import { cn } from "@/lib/utils";
import { logout } from "@/routes";
import { edit as editAppearance } from "@/routes/appearance";
import { edit as editProfile } from "@/routes/profile";
import { edit as editSecurity } from "@/routes/security";

const DEFAULT_PINNED_HREFS = PINNED_NAV_ITEMS.map((item) => item.href);

export function AppSidebar({
    onOpenPalette,
    onOpenNotifications,
    onOpenHelp,
}: {
    onOpenPalette?: () => void;
    onOpenNotifications?: () => void;
    onOpenHelp?: () => void;
}) {
    const { url, props } = usePage();
    const { auth, alfaContext } = props;
    const { state, toggleSidebar } = useSidebar();
    const isCollapsed = state === "collapsed";
    const isMobile = useIsMobile();
    const cleanup = useMobileNavigation();

    const currentPath = url.split("?")[0];
    const selectedClientCode = alfaContext?.selectedClientCode ?? "all";
    const unreadInbox = alfaContext?.unreadInboxCount ?? 0;
    const portfolioCount = alfaContext?.portfolioCount ?? 0;
    const notificationsCount = alfaContext?.notifications?.length ?? 0;
    const user = auth?.user;

    const pinStorageKey = `alfa_pinned_nav_${user?.id ?? "guest"}`;

    const [pinnedHrefs, setPinnedHrefs] = React.useState<string[]>(() => {
        if (typeof window === "undefined") return DEFAULT_PINNED_HREFS;
        try {
            const raw = window.localStorage.getItem(pinStorageKey);
            if (!raw) return DEFAULT_PINNED_HREFS;
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) {
                return Array.from(
                    new Set([
                        ...DEFAULT_PINNED_HREFS,
                        ...parsed.filter(
                            (v): v is string => typeof v === "string",
                        ),
                    ]),
                );
            }
        } catch {
            // Fall back to default pinned links if localStorage is malformed
        }
        return DEFAULT_PINNED_HREFS;
    });

    React.useEffect(() => {
        if (typeof window === "undefined") return;
        try {
            window.localStorage.setItem(
                pinStorageKey,
                JSON.stringify(pinnedHrefs),
            );
        } catch {
            // Ignore storage quota errors
        }
    }, [pinStorageKey, pinnedHrefs]);

    const [hoveredItemHref, setHoveredItemHref] = React.useState<string | null>(
        null,
    );
    const [hoveredPinHref, setHoveredPinHref] = React.useState<string | null>(
        null,
    );

    const togglePinItem = (href: string) => {
        if (DEFAULT_PINNED_HREFS.includes(href)) return;
        setHoveredItemHref(null);
        setPinnedHrefs((prev) =>
            prev.includes(href)
                ? prev.filter((item) => item !== href)
                : [...prev, href],
        );
    };

    const pinnedItems = React.useMemo(() => {
        const byHref = new Map(ALL_NAV_ITEMS.map((item) => [item.href, item]));
        return pinnedHrefs
            .map((href) => byHref.get(href))
            .filter((item): item is AlfaNavItem => Boolean(item));
    }, [pinnedHrefs]);

    const isItemActive = React.useCallback(
        (href: string) =>
            currentPath === href || currentPath.startsWith(`${href}/`),
        [currentPath],
    );

    const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>(
        () => {
            const initial: Record<string, boolean> = {};
            for (const group of SCROLLABLE_NAV_GROUPS) {
                const hasActive = group.items.some((item) =>
                    isItemActive(item.href),
                );
                initial[group.label] = group.label === "MODULES" || hasActive;
            }
            return initial;
        },
    );

    // Ensure group containing the active route automatically expands on navigation
    React.useEffect(() => {
        setOpenGroups((prev) => {
            let changed = false;
            const next = { ...prev };
            for (const group of SCROLLABLE_NAV_GROUPS) {
                if (
                    group.items.some((item) => isItemActive(item.href)) &&
                    !next[group.label]
                ) {
                    next[group.label] = true;
                    changed = true;
                }
            }
            return changed ? next : prev;
        });
    }, [currentPath, isItemActive]);

    const toggleGroup = (label: string) => {
        setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }));
    };

    const getBadgeCount = (item: AlfaNavItem): number | null => {
        if (item.badgeKey === "inbox" && unreadInbox > 0) return unreadInbox;
        if (item.badgeKey === "clients" && portfolioCount > 0)
            return portfolioCount;
        return null;
    };

    const roleLabel =
        user?.role === "admin"
            ? "Admin"
            : user?.role === "editor"
              ? "Editor"
              : user?.role === "client_hr"
                ? "Client HR"
                : "Admin";

    const handleLogout = () => {
        cleanup();
        router.flushAll();
    };

    return (
        <Sidebar
            collapsible="icon"
            variant="sidebar"
            className="glass-sidebar border-r border-slate-200/80"
        >
            {/* Static Top Header: Brand + 3 Utility Icons + Quick Search + Pinned Top Links */}
            <SidebarHeader className="gap-2.5 border-b border-slate-200/70 px-2.5 pt-3 pb-2.5">
                <div
                    className={cn(
                        "flex items-center",
                        isCollapsed
                            ? "flex-col gap-1.5"
                            : "justify-between gap-1",
                    )}
                >
                    <Link
                        href={withClientQuery("/dashboard", selectedClientCode)}
                        className="flex min-w-0 items-center gap-2 rounded-lg px-1 py-0.5 transition hover:opacity-90"
                    >
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#10252b] text-[11px] font-bold tracking-tight text-white shadow-xs">
                            AR
                        </span>
                        {!isCollapsed && (
                            <span className="truncate text-[13.5px] font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                                Alfa Tech 360i
                            </span>
                        )}
                    </Link>

                    <div
                        className={cn(
                            "flex items-center gap-0.5",
                            isCollapsed && "flex-col",
                        )}
                    >
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <button
                                    type="button"
                                    onClick={onOpenNotifications}
                                    aria-label="Notifications"
                                    className="relative flex size-7 cursor-pointer items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/10"
                                >
                                    <Bell className="size-3.5" />
                                    {notificationsCount > 0 && (
                                        <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-[#c86d51]" />
                                    )}
                                </button>
                            </TooltipTrigger>
                            <TooltipContent side="right">
                                Notifications ({notificationsCount})
                            </TooltipContent>
                        </Tooltip>

                        <Tooltip>
                            <TooltipTrigger asChild>
                                <button
                                    type="button"
                                    onClick={onOpenHelp}
                                    aria-label="Keyboard navigation guide"
                                    className="flex size-7 cursor-pointer items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/10"
                                >
                                    <HelpCircle className="size-3.5" />
                                </button>
                            </TooltipTrigger>
                            <TooltipContent side="right">
                                Keyboard guide (?)
                            </TooltipContent>
                        </Tooltip>

                        <Tooltip>
                            <TooltipTrigger asChild>
                                <button
                                    type="button"
                                    onClick={toggleSidebar}
                                    aria-label={
                                        isCollapsed
                                            ? "Expand sidebar"
                                            : "Collapse sidebar"
                                    }
                                    className="flex size-7 cursor-pointer items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/10"
                                >
                                    {isCollapsed ? (
                                        <PanelLeftOpen className="size-3.5" />
                                    ) : (
                                        <PanelLeftClose className="size-3.5" />
                                    )}
                                </button>
                            </TooltipTrigger>
                            <TooltipContent side="right">
                                {isCollapsed
                                    ? "Expand sidebar (⌘B)"
                                    : "Collapse sidebar (⌘B)"}
                            </TooltipContent>
                        </Tooltip>
                    </div>
                </div>

                {/* Quick Search / Jump Bar (⌘K) */}
                {!isCollapsed ? (
                    <button
                        type="button"
                        onClick={onOpenPalette}
                        className="flex h-8.5 w-full cursor-pointer items-center justify-between rounded-lg border border-slate-200/85 bg-slate-50/80 px-2.5 text-xs text-slate-500 transition hover:border-slate-300 hover:bg-white dark:border-white/10 dark:bg-white/5"
                    >
                        <span className="flex items-center gap-2 truncate">
                            <Search className="size-3.5 shrink-0 text-[#114b58]" />
                            <span className="truncate">Quick search...</span>
                        </span>
                        <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-500 shadow-2xs dark:border-white/10 dark:bg-white/10">
                            ⌘K
                        </kbd>
                    </button>
                ) : (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button
                                type="button"
                                onClick={onOpenPalette}
                                aria-label="Quick search"
                                className="mx-auto flex size-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200/85 bg-slate-50/80 text-[#114b58] transition hover:bg-white"
                            >
                                <Search className="size-3.5" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent side="right">
                            Quick search (⌘K)
                        </TooltipContent>
                    </Tooltip>
                )}

                {/* Pinned Static Links (customizable via pin toggle) */}
                <SidebarMenu className="gap-0.5">
                    {pinnedItems.map((item) => {
                        const active = isItemActive(item.href);
                        const badgeCount = getBadgeCount(item);
                        const canUnpin = !DEFAULT_PINNED_HREFS.includes(
                            item.href,
                        );
                        const isItemHovered = hoveredItemHref === item.href;

                        return (
                            <SidebarMenuItem
                                key={`pinned-${item.href}`}
                                className="group/menu-item relative"
                                onMouseEnter={() => setHoveredItemHref(item.href)}
                                onMouseLeave={() =>
                                    setHoveredItemHref((prev) =>
                                        prev === item.href ? null : prev,
                                    )
                                }
                            >
                                <SidebarMenuButton
                                    asChild
                                    isActive={active}
                                    tooltip={{ children: item.title }}
                                    className={cn(
                                        "h-8.5 w-full rounded-lg px-2.5 text-[13px] font-medium transition-all",
                                        active
                                            ? "bg-[#114b58] text-white shadow-xs hover:bg-[#0d3c47] hover:text-white data-[active=true]:bg-[#114b58] data-[active=true]:text-white"
                                            : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10",
                                    )}
                                >
                                    <Link
                                        href={withClientQuery(
                                            item.href,
                                            selectedClientCode,
                                        )}
                                        prefetch
                                        className="flex items-center gap-2"
                                    >
                                        <item.icon className="size-4 shrink-0" />
                                        <span className="truncate">
                                            {item.title}
                                        </span>
                                    </Link>
                                </SidebarMenuButton>

                                {badgeCount !== null && !isCollapsed && (
                                    <span
                                        className={cn(
                                            "pointer-events-none absolute top-1/2 -translate-y-1/2 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold transition-all duration-150",
                                            canUnpin && isItemHovered
                                                ? "right-8"
                                                : "right-2",
                                            active
                                                ? "bg-white/20 text-white"
                                                : "bg-[#f4e5d3] text-[#7b4328]",
                                        )}
                                    >
                                        {badgeCount}
                                    </span>
                                )}

                                {canUnpin && !isCollapsed && (
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <SidebarMenuAction
                                                showOnHover
                                                onClick={() =>
                                                    togglePinItem(item.href)
                                                }
                                                aria-label={`Unpin ${item.title}`}
                                                className={cn(
                                                    "top-2 right-1.5 size-5 cursor-pointer rounded-md",
                                                    active
                                                        ? "text-white/80 hover:bg-white/15 hover:text-white"
                                                        : "text-slate-400 hover:bg-slate-200/70 hover:text-slate-700",
                                                )}
                                            >
                                                <PinOff className="size-3" />
                                            </SidebarMenuAction>
                                        </TooltipTrigger>
                                        <TooltipContent side="right">
                                            Unpin from top
                                        </TooltipContent>
                                    </Tooltip>
                                )}
                            </SidebarMenuItem>
                        );
                    })}
                </SidebarMenu>
            </SidebarHeader>

            {/* Collapsible Scrollable Middle Sections (with Pin-to-top actions) */}
            <SidebarContent className="sidebar-scroll gap-0.5 px-1.5 py-2">
                {SCROLLABLE_NAV_GROUPS.map((group) => {
                    const isOpen =
                        isCollapsed || Boolean(openGroups[group.label]);
                    return (
                        <SidebarGroup key={group.label} className="px-1 py-0.5">
                            {!isCollapsed && (
                                <button
                                    type="button"
                                    onClick={() => toggleGroup(group.label)}
                                    aria-expanded={isOpen}
                                    className="flex h-6 w-full cursor-pointer items-center justify-between rounded-md px-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase transition hover:bg-slate-100/60 hover:text-slate-600"
                                >
                                    <span>{group.label}</span>
                                    {isOpen ? (
                                        <ChevronDown className="size-3 opacity-70" />
                                    ) : (
                                        <ChevronRight className="size-3 opacity-70" />
                                    )}
                                </button>
                            )}

                            {isOpen && (
                                <SidebarMenu className="mt-0.5 gap-0.5">
                                     {group.items.map((item) => {
                                         const active = isItemActive(item.href);
                                         const badgeCount = getBadgeCount(item);
                                         const isPinned = pinnedHrefs.includes(
                                             item.href,
                                         );
                                         const isItemHovered = hoveredItemHref === item.href;
                                         return (
                                             <SidebarMenuItem
                                                 key={item.href}
                                                 className="group/menu-item relative"
                                                 onMouseEnter={() => setHoveredItemHref(item.href)}
                                                 onMouseLeave={() =>
                                                     setHoveredItemHref((prev) =>
                                                         prev === item.href ? null : prev,
                                                     )
                                                 }
                                             >
                                                <SidebarMenuButton
                                                    asChild
                                                    isActive={active}
                                                    tooltip={{
                                                        children: item.title,
                                                    }}
                                                    className={cn(
                                                        "h-8 w-full rounded-lg px-2.5 text-[12.5px] font-medium transition-all",
                                                        active
                                                            ? "bg-[#114b58] text-white shadow-xs hover:bg-[#0d3c47] hover:text-white data-[active=true]:bg-[#114b58] data-[active=true]:text-white"
                                                            : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10",
                                                    )}
                                                >
                                                    <Link
                                                        href={withClientQuery(
                                                            item.href,
                                                            selectedClientCode,
                                                        )}
                                                        prefetch
                                                        className="flex items-center gap-2"
                                                    >
                                                        <item.icon className="size-3.5 shrink-0" />
                                                        <span className="truncate">
                                                            {item.title}
                                                        </span>
                                                    </Link>
                                                </SidebarMenuButton>

                                                 {badgeCount !== null &&
                                                     !isCollapsed && (
                                                         <span
                                                             className={cn(
                                                                 "pointer-events-none absolute top-1/2 -translate-y-1/2 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold transition-all duration-150",
                                                                 isItemHovered
                                                                     ? "right-8"
                                                                     : "right-2",
                                                                 active
                                                                     ? "bg-white/20 text-white"
                                                                     : "bg-[#f4e5d3] text-[#7b4328]",
                                                             )}
                                                         >
                                                             {badgeCount}
                                                         </span>
                                                     )}

                                                 {!isCollapsed && (
                                                     <Tooltip>
                                                         <TooltipTrigger asChild>
                                                             <SidebarMenuAction
                                                                 showOnHover={
                                                                     true
                                                                 }
                                                                 onClick={() =>
                                                                     togglePinItem(
                                                                         item.href,
                                                                     )
                                                                 }
                                                                aria-label={
                                                                    isPinned
                                                                        ? `Unpin ${item.title}`
                                                                        : `Pin ${item.title}`
                                                                }
                                                                 className={cn(
                                                                     "top-1.5 right-1.5 size-5 cursor-pointer rounded-md",
                                                                     isPinned
                                                                         ? active
                                                                             ? "text-white hover:bg-white/15 hover:text-white"
                                                                             : "text-[#114b58] hover:bg-slate-200/70"
                                                                         : active
                                                                           ? "text-white/80 hover:bg-white/15 hover:text-white"
                                                                           : "text-slate-400 hover:bg-slate-200/70 hover:text-slate-700",
                                                                 )}
                                                            >
                                                                <Pin
                                                                    className={cn(
                                                                        "size-3",
                                                                        isPinned &&
                                                                            "fill-current",
                                                                    )}
                                                                />
                                                            </SidebarMenuAction>
                                                        </TooltipTrigger>
                                                        <TooltipContent side="right">
                                                            {isPinned
                                                                ? "Unpin from top"
                                                                : "Pin to top"}
                                                        </TooltipContent>
                                                    </Tooltip>
                                                )}
                                            </SidebarMenuItem>
                                        );
                                    })}
                                </SidebarMenu>
                            )}
                        </SidebarGroup>
                    );
                })}
            </SidebarContent>

            {/* Static Bottom User Box with System Status inside popover */}
            {user && (
                <SidebarFooter className="border-t border-slate-200/70 p-2">
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <SidebarMenuButton
                                        size="lg"
                                        className="h-12 rounded-xl px-2 hover:bg-slate-100/80 data-[state=open]:bg-slate-100 dark:hover:bg-white/10"
                                        data-test="sidebar-menu-button"
                                    >
                                        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#114b58]/10 text-xs font-semibold text-[#114b58]">
                                            {(user.name || "A")
                                                .slice(0, 1)
                                                .toUpperCase()}
                                        </span>
                                        {!isCollapsed && (
                                            <div className="grid min-w-0 flex-1 text-left leading-tight">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                        {user.name}
                                                    </span>
                                                    <span className="inline-flex shrink-0 items-center rounded-full border border-emerald-200/80 bg-emerald-50 px-1.5 py-0 text-[10px] font-semibold text-emerald-700">
                                                        {roleLabel}
                                                    </span>
                                                </div>
                                                <span className="truncate text-[11px] text-slate-500">
                                                    {user.email}
                                                </span>
                                            </div>
                                        )}
                                        {!isCollapsed && (
                                            <ChevronDown className="ml-auto size-3.5 shrink-0 text-slate-400" />
                                        )}
                                    </SidebarMenuButton>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    className="w-56 rounded-xl"
                                    align="end"
                                    side={
                                        isMobile
                                            ? "top"
                                            : isCollapsed
                                              ? "right"
                                              : "top"
                                    }
                                >
                                    <DropdownMenuLabel className="px-2.5 py-2 font-normal">
                                        <div className="flex flex-col">
                                            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                {user.name}
                                            </span>
                                            <span className="truncate text-[11px] text-slate-500">
                                                {user.email}
                                            </span>
                                        </div>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuGroup>
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href={editProfile()}
                                                prefetch
                                                onClick={cleanup}
                                                className="cursor-pointer text-xs"
                                            >
                                                <UserIcon className="mr-2 size-3.5" />
                                                Profile settings
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href={editSecurity()}
                                                prefetch
                                                onClick={cleanup}
                                                className="cursor-pointer text-xs"
                                            >
                                                <Shield className="mr-2 size-3.5" />
                                                Password &amp; security
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href={editAppearance()}
                                                prefetch
                                                onClick={cleanup}
                                                className="cursor-pointer text-xs"
                                            >
                                                <SlidersHorizontal className="mr-2 size-3.5" />
                                                Appearance
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href={withClientQuery(
                                                    "/system-status",
                                                    selectedClientCode,
                                                )}
                                                prefetch
                                                onClick={cleanup}
                                                className="cursor-pointer text-xs"
                                            >
                                                <Activity className="mr-2 size-3.5 text-emerald-600" />
                                                System Status
                                            </Link>
                                        </DropdownMenuItem>
                                    </DropdownMenuGroup>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem asChild>
                                        <Link
                                            href={logout()}
                                            method="post"
                                            as="button"
                                            onClick={handleLogout}
                                            className="w-full cursor-pointer text-xs text-rose-600 focus:text-rose-600"
                                            data-test="logout-button"
                                        >
                                            <LogOut className="mr-2 size-3.5" />
                                            Sign out
                                        </Link>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarFooter>
            )}
        </Sidebar>
    );
}
