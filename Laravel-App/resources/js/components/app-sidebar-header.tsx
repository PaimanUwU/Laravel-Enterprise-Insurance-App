import { Link, router, usePage } from "@inertiajs/react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ALL_NAV_ITEMS, withClientQuery } from "@/lib/alfa-navigation";
import type { BreadcrumbItem as BreadcrumbItemType } from "@/types";

export function AppSidebarHeader({
    breadcrumbs = [],
    title,
    subtitle,
}: {
    breadcrumbs?: BreadcrumbItemType[];
    title?: string;
    subtitle?: string;
}) {
    const { url, props } = usePage();
    const { alfaContext } = props;

    const currentPath = url.split("?")[0];
    const matchedNav = ALL_NAV_ITEMS.find(
        (item) =>
            currentPath === item.href ||
            currentPath.startsWith(`${item.href}/`),
    );

    const resolvedTitle =
        title ??
        breadcrumbs[breadcrumbs.length - 1]?.title ??
        matchedNav?.title ??
        "Dashboard";

    const selectedClientCode = alfaContext?.selectedClientCode ?? "all";
    const clients = alfaContext?.clients ?? [];
    const portfolioCount = alfaContext?.portfolioCount ?? clients.length;
    const currentDate = alfaContext?.currentDate ?? "09 Dec 2026";

    const selectedClient = clients.find((c) => c.code === selectedClientCode);
    const resolvedSubtitle =
        subtitle ??
        (selectedClient
            ? `${selectedClient.name} (${selectedClient.code}) · ${currentDate}`
            : `Portfolio of ${portfolioCount} clients · ${currentDate}`);

    const handleClientScopeChange = (value: string) => {
        const nextUrl = withClientQuery(currentPath, value);
        router.visit(nextUrl, { preserveScroll: true });
    };

    return (
        <header className="sticky top-0 z-20 flex min-h-[60px] shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200/60 bg-white px-5 py-2.5 backdrop-blur-md dark:border-white/10 dark:bg-slate-950/60">
            <div className="flex min-w-0 items-center gap-2.5">
                <SidebarTrigger className="-ml-1 md:hidden" />
                <div className="min-w-0">
                    <h1 className="truncate text-[18px] font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                        {resolvedTitle}
                    </h1>
                    <p className="truncate text-[11.5px] text-slate-500 dark:text-slate-400">
                        {resolvedSubtitle}
                    </p>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
                <Link
                    href={withClientQuery("/system-status", selectedClientCode)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/90 px-3 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100/80 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                >
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    <span>Live · synced</span>
                </Link>

                {/* <div className="flex items-center gap-2"> */}
                {/*     <span className="hidden text-[10px] font-semibold tracking-wider text-slate-400 uppercase sm:inline"> */}
                {/*         CLIENT */}
                {/*     </span> */}
                {/*     <Select */}
                {/*         value={selectedClientCode} */}
                {/*         onValueChange={handleClientScopeChange} */}
                {/*     > */}
                {/*         <SelectTrigger */}
                {/*             size="sm" */}
                {/*             aria-label="Client scope switcher" */}
                {/*             className="h-8 max-w-[260px] min-w-[195px] rounded-lg border-slate-200/85 bg-white/85 text-xs font-medium text-slate-700 shadow-2xs dark:border-white/15 dark:bg-white/10 dark:text-slate-200" */}
                {/*         > */}
                {/*             <SelectValue placeholder="All clients – consultant view" /> */}
                {/*         </SelectTrigger> */}
                {/*         <SelectContent align="end"> */}
                {/*             <SelectItem value="all"> */}
                {/*                 All clients – consultant view */}
                {/*             </SelectItem> */}
                {/*             {clients.map((client) => ( */}
                {/*                 <SelectItem key={client.id} value={client.code}> */}
                {/*                     {client.code} · {client.name} */}
                {/*                 </SelectItem> */}
                {/*             ))} */}
                {/*         </SelectContent> */}
                {/*     </Select> */}
                {/* </div> */}
            </div>
        </header>
    );
}
