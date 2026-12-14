import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    AlertTriangle,
    ArrowDown,
    ArrowUp,
    ArrowUpRight,
    Banknote,
    Building2,
    Calendar as CalendarIcon,
    Check,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock,
    FileText,
    Grid3x3,
    GripVertical,
    Maximize2,
    Minimize2,
    Plus,
    RotateCcw,
    Save,
    ShieldCheck,
    SlidersHorizontal,
    TrendingUp,
    X,
} from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import {
    AlfaRiskHeatMap,
    type HeatMapCell,
} from "@/components/alfa-risk-heat-map";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { withClientQuery } from "@/lib/alfa-navigation";
import { formatRM, formatShortDate } from "@/lib/formatters";
import { cn } from "@/lib/utils";

type PanelType =
    | "kpi_grid"
    | "action_required"
    | "renewal_calendar"
    | "risk_heat_map"
    | "renewal_pipeline"
    | "annual_premium_class"
    | "premium_payments"
    | "claims_by_status"
    | "renewals_60_days"
    | "recent_declarations";

type PanelSpan = 4 | 5 | 6 | 7 | 8 | 12;

type DashboardPanel = {
    id: string;
    type: PanelType;
    span: PanelSpan;
};

type DashboardTabKey =
    | "dashboard_overview"
    | "dashboard_analysis"
    | "dashboard_operations";

type SavedLayoutRecord = {
    tab_name: DashboardTabKey;
    layout_config?: { panels?: DashboardPanel[] };
    dismissed_guide?: boolean;
};

type DashboardProps = {
    kpis: {
        activePolicies: number;
        annualPremiums: number;
        insurerCount: number;
        expiring30: number;
        expiring60: number;
        expiring90: number;
        insuredAssetValue: number;
        recordedAssetValue: number;
        insuredPct: number;
        outstandingClaimsTotal: number;
        openClaimsCount: number;
        riskCounts: {
            extreme: number;
            high: number;
            medium: number;
            low: number;
        };
    };
    summary: {
        criticalCount: number;
        highPriorityCount: number;
        renewals30: number;
        overduePaymentsCount?: number;
        nearestRenewalDays?: number | null;
        overdueActionCount?: number;
        upcomingActionCount?: number;
        todayIso?: string;
    };
    actionItems: {
        id: string;
        title: string;
        subtitle: string;
        priority: "critical" | "high";
        isOverdue?: boolean;
        daysDelta?: number;
        timingLabel?: string;
        tag: string;
        href: string;
    }[];
    calendarPolicies: {
        id: number;
        policyNumber: string;
        clientName: string;
        insuranceClass: string;
        expiryDate: string;
        isUrgent: boolean;
    }[];
    heatMap: HeatMapCell[];
    pipeline: {
        key: string;
        label: string;
        fullLabel: string;
        premium: number;
        count: number;
        isCurrent: boolean;
    }[];
    premiumByClass: {
        insuranceClass: string;
        premium: number;
        count: number;
    }[];
    paymentSummary: {
        outstanding: number;
        dueWithin14: number;
        pastDeadline: number;
        received30: number;
    };
    claimsByStatus: {
        key: string;
        label: string;
        count: number;
    }[];
    renewals60?: {
        id: number;
        policyNumber: string;
        client: string | null;
        class: string;
        expiryDate: string | null;
        premium: number;
    }[];
    recentDeclarations?: {
        id: number;
        declaration_date: string;
        declarant_name: string;
        module: string;
        action: string;
        record_reference: string;
    }[];
    savedLayouts?: Record<string, SavedLayoutRecord>;
};

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const PANEL_META: Record<PanelType, { label: string; defaultSpan: PanelSpan }> =
    {
        kpi_grid: { label: "Key figures (3×2 KPIs)", defaultSpan: 12 },
        action_required: { label: "Action required", defaultSpan: 8 },
        renewal_calendar: { label: "Renewal calendar", defaultSpan: 4 },
        risk_heat_map: { label: "Risk heat map", defaultSpan: 5 },
        renewal_pipeline: {
            label: "Renewal pipeline – next 12 months",
            defaultSpan: 7,
        },
        annual_premium_class: {
            label: "Annual premium by class",
            defaultSpan: 4,
        },
        premium_payments: { label: "Premium payments", defaultSpan: 4 },
        claims_by_status: { label: "Claims by status", defaultSpan: 4 },
        renewals_60_days: { label: "Renewals (60 days)", defaultSpan: 6 },
        recent_declarations: { label: "Recent declarations", defaultSpan: 6 },
    };

const DEFAULT_TAB_PANELS: Record<DashboardTabKey, DashboardPanel[]> = {
    dashboard_overview: [
        { id: "w-kpi", type: "kpi_grid", span: 12 },
        { id: "w-action", type: "action_required", span: 8 },
        { id: "w-cal", type: "renewal_calendar", span: 4 },
        { id: "w-heat", type: "risk_heat_map", span: 5 },
        { id: "w-pipe", type: "renewal_pipeline", span: 7 },
        { id: "w-class", type: "annual_premium_class", span: 4 },
        { id: "w-pay", type: "premium_payments", span: 4 },
        { id: "w-claims", type: "claims_by_status", span: 4 },
    ],
    dashboard_analysis: [
        { id: "a-heat", type: "risk_heat_map", span: 5 },
        { id: "a-pipe", type: "renewal_pipeline", span: 7 },
        { id: "a-class", type: "annual_premium_class", span: 6 },
        { id: "a-claims", type: "claims_by_status", span: 6 },
    ],
    dashboard_operations: [
        { id: "o-action", type: "action_required", span: 7 },
        { id: "o-ren60", type: "renewals_60_days", span: 5 },
        { id: "o-pay", type: "premium_payments", span: 6 },
        { id: "o-decl", type: "recent_declarations", span: 6 },
    ],
};

const SPAN_CLASS_MAP: Record<PanelSpan, string> = {
    4: "lg:col-span-4",
    5: "lg:col-span-5",
    6: "lg:col-span-6",
    7: "lg:col-span-7",
    8: "lg:col-span-8",
    12: "lg:col-span-12",
};

export default function Dashboard({
    kpis,
    summary,
    actionItems,
    calendarPolicies,
    heatMap,
    pipeline,
    premiumByClass,
    paymentSummary,
    claimsByStatus,
    renewals60 = [],
    recentDeclarations = [],
    savedLayouts = {},
}: DashboardProps) {
    const { alfaContext } = usePage().props;
    const selectedClientCode = alfaContext?.selectedClientCode ?? "all";
    const portfolioCount = alfaContext?.portfolioCount ?? 2;
    const currentDateLabel = alfaContext?.currentDate ?? "09 Dec 2026";
    const todayIso = summary.todayIso ?? "2026-12-09";

    const selectedClient = alfaContext?.clients.find(
        (c) => c.code === selectedClientCode,
    );

    const [activeTab, setActiveTab] =
        React.useState<DashboardTabKey>("dashboard_overview");
    const [customizing, setCustomizing] = React.useState(false);
    const [maximizedId, setMaximizedId] = React.useState<string | null>(null);
    const [draggedId, setDraggedId] = React.useState<string | null>(null);
    const [showGuide, setShowGuide] = React.useState(
        () => !savedLayouts.dashboard_overview?.dismissed_guide,
    );
    const [saving, setSaving] = React.useState(false);

    const [panelsByTab, setPanelsByTab] = React.useState<
        Record<DashboardTabKey, DashboardPanel[]>
    >(() => ({
        dashboard_overview:
            savedLayouts.dashboard_overview?.layout_config?.panels ??
            DEFAULT_TAB_PANELS.dashboard_overview,
        dashboard_analysis:
            savedLayouts.dashboard_analysis?.layout_config?.panels ??
            DEFAULT_TAB_PANELS.dashboard_analysis,
        dashboard_operations:
            savedLayouts.dashboard_operations?.layout_config?.panels ??
            DEFAULT_TAB_PANELS.dashboard_operations,
    }));

    const [calendarDate, setCalendarDate] = React.useState(() => {
        const [y, m, d] = todayIso.split("-").map(Number);
        return y && m && d ? new Date(y, m - 1, d) : new Date(2026, 11, 9);
    });
    const [hoveredMonth, setHoveredMonth] = React.useState<string | null>(null);

    const viewYear = calendarDate.getFullYear();
    const viewMonth = calendarDate.getMonth();
    const monthTitle = calendarDate.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
    });

    const calendarCells = React.useMemo(() => {
        const firstDay = new Date(viewYear, viewMonth, 1);
        const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
        const startOffset = (firstDay.getDay() + 6) % 7;
        const cells: { day: number | null; iso: string | null }[] = [];
        for (let i = 0; i < startOffset; i++) {
            cells.push({ day: null, iso: null });
        }
        for (let d = 1; d <= daysInMonth; d++) {
            const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
            cells.push({ day: d, iso });
        }
        return cells;
    }, [viewYear, viewMonth]);

    const monthPolicies = React.useMemo(() => {
        const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`;
        return calendarPolicies.filter((p) => p.expiryDate.startsWith(prefix));
    }, [calendarPolicies, viewYear, viewMonth]);

    const maxPipelinePremium = Math.max(1, ...pipeline.map((p) => p.premium));
    const totalAnnualPremium =
        kpis.annualPremiums > 0
            ? kpis.annualPremiums
            : Math.max(
                  1,
                  premiumByClass.reduce((sum, c) => sum + c.premium, 0),
              );
    const totalClaimsCount = Math.max(
        1,
        claimsByStatus.reduce((sum, s) => sum + s.count, 0),
    );

    const avgPremiumPerPolicy =
        kpis.activePolicies > 0
            ? Math.round(kpis.annualPremiums / kpis.activePolicies)
            : 0;
    const avgClaimAmount =
        kpis.openClaimsCount > 0
            ? Math.round(kpis.outstandingClaimsTotal / kpis.openClaimsCount)
            : 0;

    const overdueCount =
        summary.overdueActionCount ??
        actionItems.filter((i) => i.isOverdue).length;
    const upcomingCount =
        summary.upcomingActionCount ??
        actionItems.filter((i) => !i.isOverdue).length;

    const greetingText = React.useMemo(() => {
        const hr = new Date().getHours();
        if (hr < 12) return "Good morning";
        if (hr < 18) return "Good afternoon";
        return "Good evening";
    }, []);

    const currentPanels = panelsByTab[activeTab] ?? [];

    const updateTabPanels = (
        updater: (panels: DashboardPanel[]) => DashboardPanel[],
    ) => {
        setPanelsByTab((prev) => ({
            ...prev,
            [activeTab]: updater(prev[activeTab] ?? []),
        }));
    };

    const addPanel = (type: PanelType) => {
        const newPanel: DashboardPanel = {
            id: `panel-${type}-${Date.now()}`,
            type,
            span: PANEL_META[type].defaultSpan,
        };
        updateTabPanels((prev) => [...prev, newPanel]);
        toast.success(`${PANEL_META[type].label} added.`);
    };

    const removePanel = (id: string) => {
        updateTabPanels((prev) => prev.filter((p) => p.id !== id));
        if (maximizedId === id) setMaximizedId(null);
    };

    const movePanel = (index: number, direction: -1 | 1) => {
        const target = index + direction;
        updateTabPanels((prev) => {
            if (target < 0 || target >= prev.length) return prev;
            const copy = [...prev];
            const [item] = copy.splice(index, 1);
            copy.splice(target, 0, item);
            return copy;
        });
    };

    const handleDropOnPanel = (targetId: string) => {
        if (!draggedId || draggedId === targetId) return;
        updateTabPanels((prev) => {
            const fromIndex = prev.findIndex((p) => p.id === draggedId);
            const toIndex = prev.findIndex((p) => p.id === targetId);
            if (fromIndex === -1 || toIndex === -1) return prev;
            const copy = [...prev];
            const [moved] = copy.splice(fromIndex, 1);
            copy.splice(toIndex, 0, moved);
            return copy;
        });
        setDraggedId(null);
    };

    const changePanelType = (id: string, type: PanelType) => {
        updateTabPanels((prev) =>
            prev.map((p) => (p.id === id ? { ...p, type } : p)),
        );
    };

    const changePanelSpan = (id: string, span: PanelSpan) => {
        updateTabPanels((prev) =>
            prev.map((p) => (p.id === id ? { ...p, span } : p)),
        );
    };

    const saveLayout = () => {
        setSaving(true);
        router.post(
            "/dashboard/layout",
            {
                tab_name: activeTab,
                panels: currentPanels,
                dismissed_guide: !showGuide,
            },
            {
                preserveScroll: true,
                onFinish: () => setSaving(false),
            },
        );
    };

    const resetLayout = () => {
        const defaults = DEFAULT_TAB_PANELS[activeTab];
        setPanelsByTab((prev) => ({
            ...prev,
            [activeTab]: defaults,
        }));
        setMaximizedId(null);
        router.post(
            "/dashboard/layout",
            {
                tab_name: activeTab,
                panels: defaults,
                dismissed_guide: !showGuide,
            },
            { preserveScroll: true },
        );
    };

    const kpiCardClass =
        "glass-card group relative rounded-2xl p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#114b58]/35 hover:shadow-md";

    const nestedTileClass =
        "rounded-[14px] border shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]";

    const renderPanelContent = (type: PanelType) => {
        switch (type) {
            case "kpi_grid":
                return (
                    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                        {/* 1. Active Policies */}
                        <Link
                            href={withClientQuery(
                                "/policies",
                                selectedClientCode,
                            )}
                            className={kpiCardClass}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                    <span className="flex size-7 items-center justify-center rounded-lg bg-[#114b58]/10 text-[#114b58]">
                                        <ShieldCheck className="size-4" />
                                    </span>
                                    <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Active Policies
                                    </span>
                                </div>
                                <ArrowUpRight className="size-3.5 text-slate-300 transition-colors group-hover:text-[#114b58]" />
                            </div>
                            <div className="mt-3 flex items-baseline justify-between gap-2">
                                <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
                                    {kpis.activePolicies}
                                </span>
                                <span className="rounded-full bg-[#114b58]/8 px-2 py-0.5 text-[10.5px] font-medium text-[#114b58]">
                                    In force
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                                Placed across {kpis.insurerCount} insurers
                            </p>
                        </Link>

                        {/* 2. Annual Premiums */}
                        <Link
                            href={withClientQuery(
                                "/policies",
                                selectedClientCode,
                            )}
                            className={kpiCardClass}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                    <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-700">
                                        <Banknote className="size-4" />
                                    </span>
                                    <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Annual Premiums
                                    </span>
                                </div>
                                <ArrowUpRight className="size-3.5 text-slate-300 transition-colors group-hover:text-[#114b58]" />
                            </div>
                            <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
                                {formatRM(kpis.annualPremiums)}
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                                {avgPremiumPerPolicy > 0
                                    ? `Avg ${formatRM(avgPremiumPerPolicy)} / policy`
                                    : `Across ${kpis.insurerCount} insurers`}
                            </p>
                        </Link>

                        {/* 3. Policies Expiring */}
                        {/* <Link */}
                        {/*     href={withClientQuery( */}
                        {/*         '/policies', */}
                        {/*         selectedClientCode, */}
                        {/*     )} */}
                        {/*     className={kpiCardClass} */}
                        {/* > */}
                        {/*     <div className="flex items-center justify-between gap-2"> */}
                        {/*         <div className="flex items-center gap-2.5"> */}
                        {/*             <span className="flex size-7 items-center justify-center rounded-lg bg-[#c86d51]/12 text-[#c86d51]"> */}
                        {/*                 <Clock className="size-4" /> */}
                        {/*             </span> */}
                        {/*             <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase"> */}
                        {/*                 Policies Expiring */}
                        {/*             </span> */}
                        {/*         </div> */}
                        {/*         <ArrowUpRight className="size-3.5 text-slate-300 transition-colors group-hover:text-[#114b58]" /> */}
                        {/*     </div> */}
                        {/*     <div className="mt-3 grid grid-cols-3 gap-2"> */}
                        {/*         <div */}
                        {/*             className={cn( */}
                        {/*                 nestedTileClass, */}
                        {/*                 'border-rose-200/80 bg-rose-50/85 px-2 py-2 text-center', */}
                        {/*             )} */}
                        {/*         > */}
                        {/*             <div className="text-sm font-bold text-rose-700 tabular-nums"> */}
                        {/*                 {kpis.expiring30} */}
                        {/*             </div> */}
                        {/*             <div className="text-[10.5px] font-medium text-rose-600"> */}
                        {/*                 ≤30d */}
                        {/*             </div> */}
                        {/*         </div> */}
                        {/*         <div */}
                        {/*             className={cn( */}
                        {/*                 nestedTileClass, */}
                        {/*                 'border-amber-200/80 bg-orange-50/85 px-2 py-2 text-center', */}
                        {/*             )} */}
                        {/*         > */}
                        {/*             <div className="text-sm font-bold text-[#a64b2a] tabular-nums"> */}
                        {/*                 {kpis.expiring60} */}
                        {/*             </div> */}
                        {/*             <div className="text-[10.5px] font-medium text-[#b55a37]"> */}
                        {/*                 ≤60d */}
                        {/*             </div> */}
                        {/*         </div> */}
                        {/*         <div */}
                        {/*             className={cn( */}
                        {/*                 nestedTileClass, */}
                        {/*                 'border-yellow-200/80 bg-amber-50/85 px-2 py-2 text-center', */}
                        {/*             )} */}
                        {/*         > */}
                        {/*             <div className="text-sm font-bold text-amber-800 tabular-nums"> */}
                        {/*                 {kpis.expiring90} */}
                        {/*             </div> */}
                        {/*             <div className="text-[10.5px] font-medium text-amber-700"> */}
                        {/*                 ≤90d */}
                        {/*             </div> */}
                        {/*         </div> */}
                        {/*     </div> */}
                        {/* </Link> */}

                        {/* 4. Insured Asset Value */}
                        <Link
                            href={withClientQuery(
                                "/assets",
                                selectedClientCode,
                            )}
                            className={kpiCardClass}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                    <span className="flex size-7 items-center justify-center rounded-lg bg-amber-500/12 text-amber-700">
                                        <Building2 className="size-4" />
                                    </span>
                                    <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Insured Asset Value
                                    </span>
                                </div>
                                <ArrowUpRight className="size-3.5 text-slate-300 transition-colors group-hover:text-[#114b58]" />
                            </div>
                            <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
                                {formatRM(kpis.insuredAssetValue)}
                            </div>
                            <div className="mt-1.5 flex items-center gap-2">
                                <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                                    <div
                                        className="h-full rounded-full bg-amber-600"
                                        style={{
                                            width: `${Math.min(100, Math.max(0, kpis.insuredPct))}%`,
                                        }}
                                    />
                                </div>
                                <p className="truncate text-xs text-slate-500">
                                    {kpis.insuredPct}% of{" "}
                                    {formatRM(kpis.recordedAssetValue)} recorded
                                </p>
                            </div>
                        </Link>

                        {/* 5. Outstanding Claims */}
                        <Link
                            href={withClientQuery(
                                "/claims",
                                selectedClientCode,
                            )}
                            className={kpiCardClass}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                    <span className="flex size-7 items-center justify-center rounded-lg bg-sky-500/10 text-sky-700">
                                        <FileText className="size-4" />
                                    </span>
                                    <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Outstanding Claims
                                    </span>
                                </div>
                                <ArrowUpRight className="size-3.5 text-slate-300 transition-colors group-hover:text-[#114b58]" />
                            </div>
                            <div className="mt-3 flex items-baseline justify-between gap-2">
                                <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
                                    {formatRM(kpis.outstandingClaimsTotal)}
                                </span>
                                <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10.5px] font-medium text-sky-700">
                                    {kpis.openClaimsCount} open
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                                {avgClaimAmount > 0
                                    ? `Avg ${formatRM(avgClaimAmount)} / open claim`
                                    : "No open claims"}
                            </p>
                        </Link>

                        {/* 6. Open Risks */}
                        {/* <Link */}
                        {/*     href={withClientQuery('/risks', selectedClientCode)} */}
                        {/*     className={kpiCardClass} */}
                        {/* > */}
                        {/*     <div className="flex items-center justify-between gap-2"> */}
                        {/*         <div className="flex items-center gap-2.5"> */}
                        {/*             <span className="flex size-7 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600"> */}
                        {/*                 <AlertTriangle className="size-4" /> */}
                        {/*             </span> */}
                        {/*             <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase"> */}
                        {/*                 Open Risks */}
                        {/*             </span> */}
                        {/*         </div> */}
                        {/*         <ArrowUpRight className="size-3.5 text-slate-300 transition-colors group-hover:text-[#114b58]" /> */}
                        {/*     </div> */}
                        {/*     <div className="mt-3 grid grid-cols-4 gap-1.5"> */}
                        {/*         <div */}
                        {/*             title="Critical / Extreme risk (Score 20–25)" */}
                        {/*             className={cn( */}
                        {/*                 nestedTileClass, */}
                        {/*                 'border-rose-200/80 bg-rose-50/85 px-1.5 py-2 text-center', */}
                        {/*             )} */}
                        {/*         > */}
                        {/*             <div className="text-sm font-bold text-rose-700 tabular-nums"> */}
                        {/*                 {kpis.riskCounts.extreme} */}
                        {/*             </div> */}
                        {/*             <div className="text-[10px] font-medium text-rose-600"> */}
                        {/*                 Crit */}
                        {/*             </div> */}
                        {/*         </div> */}
                        {/*         <div */}
                        {/*             title="High risk (Score 10–16)" */}
                        {/*             className={cn( */}
                        {/*                 nestedTileClass, */}
                        {/*                 'border-orange-200/80 bg-orange-50/85 px-1.5 py-2 text-center', */}
                        {/*             )} */}
                        {/*         > */}
                        {/*             <div className="text-sm font-bold text-[#a64b2a] tabular-nums"> */}
                        {/*                 {kpis.riskCounts.high} */}
                        {/*             </div> */}
                        {/*             <div className="text-[10px] font-medium text-[#b55a37]"> */}
                        {/*                 High */}
                        {/*             </div> */}
                        {/*         </div> */}
                        {/*         <div */}
                        {/*             title="Medium risk (Score 5–9)" */}
                        {/*             className={cn( */}
                        {/*                 nestedTileClass, */}
                        {/*                 'border-amber-200/80 bg-amber-50/85 px-1.5 py-2 text-center', */}
                        {/*             )} */}
                        {/*         > */}
                        {/*             <div className="text-sm font-bold text-amber-800 tabular-nums"> */}
                        {/*                 {kpis.riskCounts.medium} */}
                        {/*             </div> */}
                        {/*             <div className="text-[10px] font-medium text-amber-700"> */}
                        {/*                 Med */}
                        {/*             </div> */}
                        {/*         </div> */}
                        {/*         <div */}
                        {/*             title="Low risk (Score 1–4)" */}
                        {/*             className={cn( */}
                        {/*                 nestedTileClass, */}
                        {/*                 'border-emerald-200/80 bg-emerald-50/85 px-1.5 py-2 text-center', */}
                        {/*             )} */}
                        {/*         > */}
                        {/*             <div className="text-sm font-bold text-emerald-700 tabular-nums"> */}
                        {/*                 {kpis.riskCounts.low} */}
                        {/*             </div> */}
                        {/*             <div className="text-[10px] font-medium text-emerald-600"> */}
                        {/*                 Low */}
                        {/*             </div> */}
                        {/*         </div> */}
                        {/*     </div> */}
                        {/* </Link> */}
                    </div>
                );

            case "action_required":
                return (
                    <div className="flex h-full flex-col">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <AlertTriangle className="size-4 text-rose-600" />
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    Action required
                                </h3>
                                {overdueCount > 0 && (
                                    <Badge
                                        variant="outline"
                                        className="border-rose-200/90 bg-rose-50/90 text-[11px] font-medium text-rose-700"
                                    >
                                        {overdueCount} overdue
                                    </Badge>
                                )}
                                {upcomingCount > 0 && (
                                    <Badge
                                        variant="outline"
                                        className="border-amber-200/80 bg-amber-50/80 text-[11px] font-medium text-amber-800"
                                    >
                                        {upcomingCount} upcoming
                                    </Badge>
                                )}
                            </div>
                            <span className="text-xs text-slate-400">
                                {actionItems.length}{" "}
                                {actionItems.length === 1 ? "item" : "items"}
                            </span>
                        </div>

                        {actionItems.length === 0 ? (
                            <div className="flex flex-1 flex-col items-center justify-center gap-2 py-14 text-center">
                                <CheckCircle2 className="size-7 text-emerald-600" />
                                <p className="text-xs font-medium text-slate-500">
                                    Nothing outstanding.
                                </p>
                            </div>
                        ) : (
                            <div className="mt-3 max-h-[260px] space-y-2 overflow-y-auto pr-1">
                                {actionItems.map((item) => (
                                    <Link
                                        key={item.id}
                                        href={withClientQuery(
                                            item.href,
                                            selectedClientCode,
                                        )}
                                        className={cn(
                                            "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition",
                                            item.isOverdue
                                                ? "border-rose-200/85 bg-rose-50/75 hover:border-rose-300 hover:bg-rose-50"
                                                : "border-slate-200/70 bg-white/80 hover:border-[#114b58]/30 hover:bg-white",
                                        )}
                                    >
                                        <div className="flex min-w-0 items-center gap-2.5">
                                            <span
                                                className={cn(
                                                    "size-2 shrink-0 rounded-full",
                                                    item.isOverdue
                                                        ? "bg-rose-600"
                                                        : item.priority ===
                                                            "critical"
                                                          ? "bg-[#c86d51]"
                                                          : "bg-amber-500",
                                                )}
                                            />
                                            <div className="min-w-0">
                                                <div className="truncate text-xs font-semibold text-slate-900">
                                                    {item.title}
                                                </div>
                                                <div className="truncate text-[11px] text-slate-500">
                                                    {item.subtitle}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-1.5">
                                            {item.timingLabel && (
                                                <Badge
                                                    variant="outline"
                                                    className={cn(
                                                        "text-[10.5px] font-medium",
                                                        item.isOverdue
                                                            ? "border-rose-200 bg-rose-100/90 text-rose-800"
                                                            : "border-amber-200/80 bg-amber-50/90 text-amber-800",
                                                    )}
                                                >
                                                    {item.timingLabel}
                                                </Badge>
                                            )}
                                            <Badge
                                                variant="secondary"
                                                className="bg-white/90 text-[10.5px] font-medium text-slate-700"
                                            >
                                                {item.tag}
                                            </Badge>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                );

            case "renewal_calendar":
                return (
                    <div className="flex h-full flex-col">
                        <div className="flex items-start gap-2.5">
                            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-sky-700">
                                <CalendarIcon className="size-4" />
                            </span>
                            <div>
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    Renewal calendar
                                </h3>
                                <p className="text-[11px] text-slate-500">
                                    Policy expiry dates
                                </p>
                            </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="size-7 rounded-lg bg-white/80"
                                onClick={() =>
                                    setCalendarDate(
                                        new Date(viewYear, viewMonth - 1, 1),
                                    )
                                }
                                aria-label="Previous month"
                            >
                                <ChevronLeft className="size-3.5" />
                            </Button>
                            <span className="text-xs font-semibold text-slate-800">
                                {monthTitle}
                            </span>
                            <div className="flex items-center gap-1">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    className="size-7 rounded-lg bg-white/80"
                                    onClick={() =>
                                        setCalendarDate(
                                            new Date(
                                                viewYear,
                                                viewMonth + 1,
                                                1,
                                            ),
                                        )
                                    }
                                    aria-label="Next month"
                                >
                                    <ChevronRight className="size-3.5" />
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="h-7 rounded-lg bg-white/80 px-2.5 text-[11px]"
                                    onClick={() => {
                                        const [y, m, d] = todayIso
                                            .split("-")
                                            .map(Number);
                                        setCalendarDate(new Date(y, m - 1, d));
                                    }}
                                >
                                    Today
                                </Button>
                            </div>
                        </div>

                        <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[10.5px] font-medium text-slate-400">
                            {WEEKDAYS.map((d) => (
                                <div key={d} className="py-1">
                                    {d}
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-7 gap-1 text-center">
                            {calendarCells.map((cell, idx) => {
                                if (!cell.day || !cell.iso) {
                                    return (
                                        <div
                                            key={`empty-${idx}`}
                                            className="h-7"
                                        />
                                    );
                                }
                                const isToday = cell.iso === todayIso;
                                const dayEvents = monthPolicies.filter(
                                    (p) => p.expiryDate === cell.iso,
                                );
                                const hasUrgent = dayEvents.some(
                                    (p) => p.isUrgent,
                                );

                                return (
                                    <div
                                        key={cell.iso}
                                        title={
                                            dayEvents.length > 0
                                                ? dayEvents
                                                      .map(
                                                          (e) =>
                                                              `${e.policyNumber} (${e.clientName})`,
                                                      )
                                                      .join(", ")
                                                : undefined
                                        }
                                        className={cn(
                                            "relative flex h-7 items-center justify-center rounded-lg text-xs tabular-nums transition",
                                            isToday &&
                                                "border border-[#114b58] bg-[#114b58]/8 font-semibold text-[#114b58]",
                                            !isToday &&
                                                dayEvents.length > 0 &&
                                                (hasUrgent
                                                    ? "bg-rose-50 font-semibold text-rose-700"
                                                    : "bg-[#114b58]/10 font-semibold text-[#114b58]"),
                                            !isToday &&
                                                dayEvents.length === 0 &&
                                                "text-slate-700 hover:bg-slate-100/70",
                                        )}
                                    >
                                        {cell.day}
                                        {dayEvents.length > 0 && (
                                            <span
                                                className={cn(
                                                    "absolute bottom-0.5 size-1 rounded-full",
                                                    hasUrgent
                                                        ? "bg-rose-600"
                                                        : "bg-[#114b58]",
                                                )}
                                            />
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-3 border-t border-slate-200/60 pt-2.5 text-[11px] text-slate-500">
                            {monthPolicies.length === 0 ? (
                                <span>No policy expires this month.</span>
                            ) : (
                                <div className="space-y-1">
                                    {monthPolicies.slice(0, 2).map((p) => (
                                        <div
                                            key={p.id}
                                            className="flex items-center justify-between gap-2"
                                        >
                                            <span className="truncate font-medium text-slate-700">
                                                {p.policyNumber} ·{" "}
                                                {p.clientName}
                                            </span>
                                            <span className="shrink-0 text-[10.5px] text-rose-600">
                                                {p.expiryDate.slice(5)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                );

            case "risk_heat_map":
                return (
                    <div>
                        <div className="mb-3 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <span className="flex size-7 items-center justify-center rounded-lg bg-[#c86d51]/12 text-[#c86d51]">
                                    <Grid3x3 className="size-4" />
                                </span>
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    Risk heat map
                                </h3>
                            </div>
                            <span className="text-[11px] text-slate-400">
                                Open risks · click a cell
                            </span>
                        </div>

                        <AlfaRiskHeatMap
                            cells={heatMap}
                            onCellClick={(cell) =>
                                router.visit(
                                    withClientQuery(
                                        `/risks?likelihood=${cell.likelihood}&impact=${cell.impact}`,
                                        selectedClientCode,
                                    ),
                                )
                            }
                        />
                    </div>
                );

            case "renewal_pipeline":
                return (
                    <div className="flex h-full flex-col justify-between">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <span className="flex size-7 items-center justify-center rounded-lg bg-sky-500/10 text-[#114b58]">
                                    <TrendingUp className="size-4" />
                                </span>
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    Renewal pipeline – next 12 months
                                </h3>
                            </div>
                            <span className="text-[11px] text-slate-400">
                                Premium due for renewal
                            </span>
                        </div>

                        <div className="mt-4 flex flex-1 flex-col justify-end">
                            <div className="grid h-44 grid-cols-12 items-end gap-2 border-b border-slate-200/80 pb-2">
                                {pipeline.map((month) => {
                                    const pct =
                                        month.premium > 0
                                            ? Math.max(
                                                  12,
                                                  Math.round(
                                                      (month.premium /
                                                          maxPipelinePremium) *
                                                          100,
                                                  ),
                                              )
                                            : 4;
                                    const isHovered =
                                        hoveredMonth === month.key;

                                    return (
                                        <button
                                            key={month.key}
                                            type="button"
                                            onMouseEnter={() =>
                                                setHoveredMonth(month.key)
                                            }
                                            onMouseLeave={() =>
                                                setHoveredMonth(null)
                                            }
                                            onClick={() => {
                                                const [y, m] = month.key
                                                    .split("-")
                                                    .map(Number);
                                                setCalendarDate(
                                                    new Date(y, m - 1, 1),
                                                );
                                            }}
                                            title={`${month.fullLabel}: ${formatRM(month.premium)} (${month.count} policies)`}
                                            className="group relative flex h-full cursor-pointer flex-col items-center justify-end"
                                        >
                                            {isHovered && month.premium > 0 && (
                                                <div className="absolute -top-7 z-10 rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-medium whitespace-nowrap text-white shadow-sm">
                                                    {formatRM(month.premium)}
                                                </div>
                                            )}
                                            <div
                                                style={{ height: `${pct}%` }}
                                                className={cn(
                                                    "w-full max-w-[26px] rounded-t-md transition-all",
                                                    month.premium > 0
                                                        ? month.isCurrent
                                                            ? "bg-[#c86d51] group-hover:bg-[#b55a3e]"
                                                            : "bg-[#114b58] group-hover:bg-[#0d3a44]"
                                                        : month.isCurrent
                                                          ? "h-1 bg-[#c86d51]/80"
                                                          : "h-1 bg-slate-300/80",
                                                )}
                                            />
                                        </button>
                                    );
                                })}
                            </div>
                            <div className="mt-2 grid grid-cols-12 gap-2 text-center text-[11px] font-medium text-slate-500">
                                {pipeline.map((month) => (
                                    <span key={month.key}>{month.label}</span>
                                ))}
                            </div>
                        </div>
                    </div>
                );

            case "annual_premium_class":
                return (
                    <div>
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                Annual premium by class
                            </h3>
                            <span className="text-[11px] text-slate-400">
                                Share of {formatRM(totalAnnualPremium)}
                            </span>
                        </div>
                        {premiumByClass.length === 0 ? (
                            <div className="flex h-32 items-center justify-center text-xs text-slate-400">
                                No active policies
                            </div>
                        ) : (
                            <div className="mt-3 space-y-2.5">
                                {premiumByClass.slice(0, 4).map((row) => {
                                    const share =
                                        totalAnnualPremium > 0
                                            ? (row.premium /
                                                  totalAnnualPremium) *
                                              100
                                            : 0;
                                    return (
                                        <div
                                            key={row.insuranceClass}
                                            title={`${row.insuranceClass}: ${share.toFixed(1)}% of ${formatRM(totalAnnualPremium)} (${row.count} policies)`}
                                            className="space-y-1"
                                        >
                                            <div className="flex items-center justify-between gap-2 text-xs">
                                                <span className="truncate font-medium text-slate-700">
                                                    {row.insuranceClass}
                                                </span>
                                                <span className="shrink-0 text-slate-900 tabular-nums">
                                                    <span className="mr-1.5 text-[11px] font-medium text-slate-400">
                                                        {share.toFixed(1)}%
                                                    </span>
                                                    <span className="font-semibold">
                                                        {formatRM(row.premium)}
                                                    </span>
                                                </span>
                                            </div>
                                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                                                <div
                                                    className="h-full rounded-full bg-[#114b58] transition-all"
                                                    style={{
                                                        width: `${Math.max(4, Math.min(100, share))}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                );

            case "premium_payments":
                return (
                    <div>
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                Premium payments
                            </h3>
                            <span className="text-[11px] text-slate-400">
                                Current policy periods
                            </span>
                        </div>
                        <div className="mt-3 divide-y divide-slate-200/60 text-xs">
                            <div className="flex items-center justify-between py-2">
                                <span className="text-slate-600">
                                    Outstanding premium
                                </span>
                                <span className="font-semibold text-slate-900 tabular-nums">
                                    {formatRM(paymentSummary.outstanding)}
                                </span>
                            </div>
                            <div className="flex items-center justify-between py-2">
                                <span className="text-slate-600">
                                    Due within 14 days
                                </span>
                                <span className="font-semibold text-[#c86d51] tabular-nums">
                                    {formatRM(paymentSummary.dueWithin14)}
                                </span>
                            </div>
                            <div className="flex items-center justify-between py-2">
                                <span className="text-slate-600">
                                    Past payment deadline
                                </span>
                                <span className="font-semibold text-rose-600 tabular-nums">
                                    {formatRM(paymentSummary.pastDeadline)}
                                </span>
                            </div>
                            <div className="flex items-center justify-between py-2">
                                <span className="text-slate-600">
                                    Received in last 30 days
                                </span>
                                <span className="font-semibold text-emerald-700 tabular-nums">
                                    {formatRM(paymentSummary.received30)}
                                </span>
                            </div>
                        </div>
                    </div>
                );

            case "claims_by_status":
                return (
                    <div>
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                Claims by status
                            </h3>
                            <span className="text-[11px] text-slate-400">
                                Count of claims
                            </span>
                        </div>
                        <div className="mt-3 divide-y divide-slate-200/60 text-xs">
                            {claimsByStatus.map((row) => {
                                const pct = Math.round(
                                    (row.count / totalClaimsCount) * 100,
                                );
                                return (
                                    <div
                                        key={row.key}
                                        className="flex items-center justify-between gap-3 py-2"
                                    >
                                        <span className="text-slate-600">
                                            {row.label}
                                        </span>
                                        <div className="flex items-center gap-2.5">
                                            <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-slate-100 sm:block">
                                                <div
                                                    className="h-full rounded-full bg-[#114b58]"
                                                    style={{
                                                        width: `${row.count > 0 ? Math.max(12, pct) : 0}%`,
                                                    }}
                                                />
                                            </div>
                                            <span className="min-w-[54px] text-right font-semibold text-slate-900 tabular-nums">
                                                {row.count} claims
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );

            case "renewals_60_days":
                return (
                    <div>
                        <div className="mb-3 flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-slate-900">
                                Renewals (60 days)
                            </h3>
                            <span className="text-[11px] text-slate-400">
                                {renewals60.length} upcoming
                            </span>
                        </div>
                        {renewals60.length === 0 ? (
                            <p className="py-8 text-center text-xs text-slate-400">
                                No renewals in the next 60 days.
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {renewals60.map((r) => (
                                    <Link
                                        key={r.id}
                                        href={withClientQuery(
                                            "/policies",
                                            selectedClientCode,
                                        )}
                                        className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white/80 px-3 py-2 text-xs transition hover:border-[#114b58]/30"
                                    >
                                        <div className="min-w-0">
                                            <div className="truncate font-semibold text-slate-900">
                                                {r.policyNumber} · {r.class}
                                            </div>
                                            <div className="truncate text-[11px] text-slate-500">
                                                {r.client} · Exp {r.expiryDate}
                                            </div>
                                        </div>
                                        <span className="shrink-0 font-semibold text-[#114b58] tabular-nums">
                                            {formatRM(r.premium)}
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                );

            case "recent_declarations":
                return (
                    <div>
                        <div className="mb-3 flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-slate-900">
                                Recent declarations
                            </h3>
                            <Link
                                href={withClientQuery(
                                    "/declarations",
                                    selectedClientCode,
                                )}
                                className="text-[11px] font-medium text-[#114b58] hover:underline"
                            >
                                View all
                            </Link>
                        </div>
                        {recentDeclarations.length === 0 ? (
                            <p className="py-8 text-center text-xs text-slate-400">
                                No recent declarations recorded.
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {recentDeclarations.map((d) => (
                                    <div
                                        key={d.id}
                                        className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white/80 px-3 py-2 text-xs"
                                    >
                                        <div className="min-w-0 truncate">
                                            <span className="font-semibold text-slate-900">
                                                {d.record_reference}
                                            </span>{" "}
                                            <span className="text-slate-500">
                                                · {d.module} ({d.action})
                                            </span>
                                        </div>
                                        <span className="shrink-0 text-[11px] text-slate-500">
                                            {d.declarant_name} ·{" "}
                                            {formatShortDate(
                                                d.declaration_date,
                                            )}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                );
        }
    };

    const visiblePanels = currentPanels.filter(
        (p) => !maximizedId || maximizedId === p.id,
    );

    const overduePaymentsCount = summary.overduePaymentsCount ?? 0;
    const nearestRenewalDays = summary.nearestRenewalDays ?? null;

    return (
        <>
            <Head title="Dashboard" />

            <div className="space-y-3.5">
                {/* Daily Focus Welcome Banner + Customize Toggle */}
                <section className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3.5">
                    <div>
                        <h2 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                            {greetingText}
                        </h2>
                        <p className="text-xs text-slate-500">
                            {selectedClient
                                ? `${selectedClient.name} daily focus · ${currentDateLabel}`
                                : `Daily focus across ${portfolioCount} clients · ${currentDateLabel}`}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {overduePaymentsCount > 0 && (
                            <Link
                                href={withClientQuery(
                                    "/payments",
                                    selectedClientCode,
                                )}
                                className="inline-flex h-7 items-center gap-1.5 rounded-full border border-rose-200/90 bg-rose-50/90 px-3 text-xs font-medium text-rose-700 transition hover:bg-rose-100/80"
                            >
                                <span className="size-1.5 rounded-full bg-rose-500" />
                                {overduePaymentsCount}{" "}
                                {overduePaymentsCount === 1
                                    ? "payment"
                                    : "payments"}{" "}
                                overdue
                            </Link>
                        )}

                        {nearestRenewalDays !== null && (
                            <Link
                                href={withClientQuery(
                                    "/policies",
                                    selectedClientCode,
                                )}
                                className="inline-flex h-7 items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50/90 px-3 text-xs font-medium text-amber-800 transition hover:bg-amber-100/80"
                            >
                                <span className="size-1.5 rounded-full bg-[#c86d51]" />
                                {nearestRenewalDays === 0
                                    ? "Renewal due today"
                                    : `Next renewal in ${nearestRenewalDays}d`}
                            </Link>
                        )}

                        {overduePaymentsCount === 0 &&
                            nearestRenewalDays === null && (
                                <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/90 px-3 text-xs font-medium text-emerald-700">
                                    <span className="size-1.5 rounded-full bg-emerald-500" />
                                    All obligations on track
                                </span>
                            )}

                        <Button
                            type="button"
                            size="sm"
                            variant={customizing ? "default" : "outline"}
                            onClick={() => setCustomizing((v) => !v)}
                            className={cn(
                                "h-7 rounded-full px-3 text-xs",
                                customizing
                                    ? "bg-[#114b58] text-white hover:bg-[#0d3a44]"
                                    : "border-slate-200/90 bg-white/85 text-slate-700 hover:bg-white",
                            )}
                        >
                            {customizing ? (
                                <>
                                    <Check className="size-3.5" />
                                    Done customizing
                                </>
                            ) : (
                                <>
                                    <SlidersHorizontal className="size-3.5" />
                                    Customize
                                </>
                            )}
                        </Button>
                    </div>
                </section>

                {/* Customization Bar */}
                {(customizing || activeTab !== "dashboard_overview") && (
                    <section className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-2.5">
                        <Tabs
                            value={activeTab}
                            onValueChange={(v) => {
                                setActiveTab(v as DashboardTabKey);
                                setMaximizedId(null);
                            }}
                        >
                            <TabsList>
                                <TabsTrigger value="dashboard_overview">
                                    Overview
                                </TabsTrigger>
                                <TabsTrigger value="dashboard_analysis">
                                    Analysis
                                </TabsTrigger>
                                <TabsTrigger value="dashboard_operations">
                                    Operations
                                </TabsTrigger>
                            </TabsList>
                        </Tabs>

                        {customizing && (
                            <div className="flex flex-wrap items-center gap-2">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            className="h-8 bg-white/85 text-xs"
                                        >
                                            <Plus className="size-3.5" />
                                            Add panel
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        align="end"
                                        className="w-60"
                                    >
                                        {(
                                            Object.entries(PANEL_META) as [
                                                PanelType,
                                                {
                                                    label: string;
                                                    defaultSpan: PanelSpan;
                                                },
                                            ][]
                                        ).map(([type, meta]) => (
                                            <DropdownMenuItem
                                                key={type}
                                                onClick={() => addPanel(type)}
                                                className="cursor-pointer text-xs"
                                            >
                                                <Plus className="mr-2 size-3.5 text-[#114b58]" />
                                                {meta.label}
                                            </DropdownMenuItem>
                                        ))}
                                    </DropdownMenuContent>
                                </DropdownMenu>

                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={resetLayout}
                                    className="h-8 bg-white/85 text-xs"
                                >
                                    <RotateCcw className="size-3.5" />
                                    Reset
                                </Button>

                                <Button
                                    type="button"
                                    size="sm"
                                    disabled={saving}
                                    onClick={saveLayout}
                                    className="h-8 bg-[#114b58] text-xs text-white hover:bg-[#0d3a44]"
                                >
                                    <Save className="size-3.5" />
                                    Save layout
                                </Button>
                            </div>
                        )}
                    </section>
                )}

                {customizing && showGuide && (
                    <div className="glass-card flex items-start justify-between gap-4 rounded-2xl border border-[#114b58]/20 bg-[#114b58]/5 px-4 py-2.5 text-xs">
                        <p className="text-slate-600">
                            <strong className="text-slate-900">
                                Workspace customization:
                            </strong>{" "}
                            Drag any panel by its grip handle (or use arrows) to
                            reorder, resize its width, swap its content, or add
                            panels like <em>Renewals (60 days)</em> and{" "}
                            <em>Recent declarations</em>, then click{" "}
                            <strong>Save layout</strong>.
                        </p>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-7 shrink-0 bg-white/85 text-xs"
                            onClick={() => setShowGuide(false)}
                        >
                            Got it
                        </Button>
                    </div>
                )}

                {/* Dynamic 12-Column Dashboard Grid */}
                <section className="grid gap-3.5 lg:grid-cols-12">
                    {visiblePanels.map((panel, index) => {
                        const isMax = maximizedId === panel.id;
                        const isTransparentGroup =
                            panel.type === "kpi_grid" && !customizing && !isMax;

                        return (
                            <div
                                key={panel.id}
                                draggable={customizing}
                                onDragStart={() => setDraggedId(panel.id)}
                                onDragOver={(e) => {
                                    if (customizing) e.preventDefault();
                                }}
                                onDrop={() => handleDropOnPanel(panel.id)}
                                onDragEnd={() => setDraggedId(null)}
                                className={cn(
                                    "col-span-1 transition-all",
                                    isMax
                                        ? "lg:col-span-12"
                                        : SPAN_CLASS_MAP[panel.span],
                                    !isTransparentGroup &&
                                        "glass-card rounded-2xl p-4",
                                    customizing &&
                                        "ring-1 ring-[#114b58]/25 ring-offset-1",
                                    draggedId === panel.id && "opacity-60",
                                )}
                            >
                                {customizing && (
                                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-2">
                                        <div className="flex items-center gap-1.5">
                                            <span
                                                className="cursor-grab text-slate-400 hover:text-slate-700"
                                                title="Drag to reorder"
                                            >
                                                <GripVertical className="size-4" />
                                            </span>
                                            <Select
                                                value={panel.type}
                                                onValueChange={(v) =>
                                                    changePanelType(
                                                        panel.id,
                                                        v as PanelType,
                                                    )
                                                }
                                            >
                                                <SelectTrigger
                                                    size="sm"
                                                    className="h-7 bg-white/85 text-xs font-medium"
                                                >
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {(
                                                        Object.entries(
                                                            PANEL_META,
                                                        ) as [
                                                            PanelType,
                                                            { label: string },
                                                        ][]
                                                    ).map(([type, meta]) => (
                                                        <SelectItem
                                                            key={type}
                                                            value={type}
                                                        >
                                                            {meta.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="flex items-center gap-1">
                                            <Select
                                                value={String(panel.span)}
                                                onValueChange={(v) =>
                                                    changePanelSpan(
                                                        panel.id,
                                                        Number(v) as PanelSpan,
                                                    )
                                                }
                                            >
                                                <SelectTrigger
                                                    size="sm"
                                                    className="h-7 w-24 bg-white/85 text-[11px]"
                                                    aria-label="Panel width"
                                                >
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="4">
                                                        1/3 width
                                                    </SelectItem>
                                                    <SelectItem value="5">
                                                        5/12 width
                                                    </SelectItem>
                                                    <SelectItem value="6">
                                                        1/2 width
                                                    </SelectItem>
                                                    <SelectItem value="7">
                                                        7/12 width
                                                    </SelectItem>
                                                    <SelectItem value="8">
                                                        2/3 width
                                                    </SelectItem>
                                                    <SelectItem value="12">
                                                        Full width
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>

                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="size-7 text-slate-500"
                                                disabled={index === 0}
                                                onClick={() =>
                                                    movePanel(index, -1)
                                                }
                                                title="Move earlier"
                                            >
                                                <ArrowUp className="size-3.5" />
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="size-7 text-slate-500"
                                                disabled={
                                                    index ===
                                                    currentPanels.length - 1
                                                }
                                                onClick={() =>
                                                    movePanel(index, 1)
                                                }
                                                title="Move later"
                                            >
                                                <ArrowDown className="size-3.5" />
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="size-7 text-slate-500"
                                                onClick={() =>
                                                    setMaximizedId(
                                                        isMax ? null : panel.id,
                                                    )
                                                }
                                                title={
                                                    isMax
                                                        ? "Restore"
                                                        : "Maximize"
                                                }
                                            >
                                                {isMax ? (
                                                    <Minimize2 className="size-3.5" />
                                                ) : (
                                                    <Maximize2 className="size-3.5" />
                                                )}
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="size-7 text-slate-500 hover:text-rose-600"
                                                onClick={() =>
                                                    removePanel(panel.id)
                                                }
                                                title="Hide panel"
                                            >
                                                <X className="size-3.5" />
                                            </Button>
                                        </div>
                                    </div>
                                )}

                                {renderPanelContent(panel.type)}
                            </div>
                        );
                    })}
                </section>
            </div>
        </>
    );
}
