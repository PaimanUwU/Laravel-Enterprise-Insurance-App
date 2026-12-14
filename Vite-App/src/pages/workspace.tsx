import { Head, router, usePage } from '@inertiajs/react';
import {
    GripVertical,
    Maximize2,
    Minimize2,
    Plus,
    RotateCcw,
    X,
} from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import {
    AlfaRiskHeatMap,
    type HeatMapCell,
} from '@/components/alfa-risk-heat-map';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { withClientQuery } from '@/lib/alfa-navigation';
import { formatRM, formatShortDate } from '@/lib/formatters';

type PanelType =
    | 'key_figures'
    | 'renewals_60_days'
    | 'action_list'
    | 'risk_heat_map'
    | 'record_declarations';

type PanelItem = {
    id: string;
    type: PanelType;
};

type WorkspaceProps = {
    metrics: {
        activePolicies: number;
        renewals30: number;
        outstandingPremium: number;
        openClaims: number;
        openClaimsAmount: number;
        highExtremeRisks: number;
        assetsWithoutInsurance: number;
    };
    renewals60: {
        id: number;
        policyNumber: string;
        client: string | null;
        class: string;
        expiryDate: string | null;
        premium: number;
    }[];
    risks: {
        id: number;
        likelihood: number;
        impact: number;
        severity: string;
    }[];
    declarations: {
        id: number;
        declaration_date: string;
        declarant_name: string;
        module: string;
        action: string;
        record_reference: string;
    }[];
};

const PANEL_LABELS: Record<PanelType, string> = {
    key_figures: 'Key figures',
    renewals_60_days: 'Renewals (60 days)',
    action_list: 'Action list',
    risk_heat_map: 'Risk heat map',
    record_declarations: 'Recent declarations',
};

const DEFAULT_PANELS: Record<string, PanelItem[]> = {
    overview: [
        { id: 'p-1', type: 'key_figures' },
        { id: 'p-2', type: 'renewals_60_days' },
        { id: 'p-3', type: 'action_list' },
        { id: 'p-4', type: 'risk_heat_map' },
    ],
    analysis: [
        { id: 'p-5', type: 'risk_heat_map' },
        { id: 'p-6', type: 'renewals_60_days' },
    ],
    editing: [{ id: 'p-7', type: 'record_declarations' }],
};

export default function Workspace({
    metrics,
    renewals60,
    risks,
    declarations,
}: WorkspaceProps) {
    const { alfaContext } = usePage().props;
    const clientCode = alfaContext?.selectedClientCode ?? 'all';
    const [tab, setTab] = React.useState('overview');
    const [showGuide, setShowGuide] = React.useState(true);
    const [maximizedId, setMaximizedId] = React.useState<string | null>(null);
    const [panelsByTab, setPanelsByTab] = React.useState(DEFAULT_PANELS);

    const heatMapCells: HeatMapCell[] = React.useMemo(() => {
        const out: HeatMapCell[] = [];
        for (let l = 5; l >= 1; l--) {
            for (let i = 1; i <= 5; i++) {
                const score = l * i;
                const band =
                    score >= 20
                        ? 'Ext'
                        : score >= 10
                          ? 'High'
                          : score >= 5
                            ? 'Med'
                            : 'Low';
                out.push({
                    likelihood: l,
                    impact: i,
                    score,
                    band,
                    count: risks.filter(
                        (r) => r.likelihood === l && r.impact === i,
                    ).length,
                });
            }
        }
        return out;
    }, [risks]);

    const currentPanels = panelsByTab[tab] ?? [];

    const addPanel = () => {
        const newPanel: PanelItem = {
            id: `p-${Date.now()}`,
            type: 'key_figures',
        };
        setPanelsByTab((prev) => ({
            ...prev,
            [tab]: [...(prev[tab] ?? []), newPanel],
        }));
        toast.success('Panel added to workspace.');
    };

    const removePanel = (id: string) => {
        setPanelsByTab((prev) => ({
            ...prev,
            [tab]: (prev[tab] ?? []).filter((p) => p.id !== id),
        }));
        if (maximizedId === id) setMaximizedId(null);
    };

    const changePanelType = (id: string, type: PanelType) => {
        setPanelsByTab((prev) => ({
            ...prev,
            [tab]: (prev[tab] ?? []).map((p) =>
                p.id === id ? { ...p, type } : p,
            ),
        }));
    };

    const resetLayout = () => {
        setPanelsByTab(DEFAULT_PANELS);
        setMaximizedId(null);
        toast.info('Workspace layout reset to default.');
    };

    const renderPanelBody = (type: PanelType) => {
        switch (type) {
            case 'key_figures':
                return (
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        <div className="rounded-xl border border-slate-200/70 bg-white/80 p-3">
                            <div className="text-lg font-bold text-slate-900 tabular-nums">
                                {metrics.activePolicies}
                            </div>
                            <div className="text-[11px] text-slate-500">
                                active policies
                            </div>
                        </div>
                        <div className="rounded-xl border border-slate-200/70 bg-white/80 p-3">
                            <div className="text-lg font-bold text-slate-900 tabular-nums">
                                {metrics.renewals30}
                            </div>
                            <div className="text-[11px] text-slate-500">
                                renewals within 30 days
                            </div>
                        </div>
                        <div className="rounded-xl border border-slate-200/70 bg-white/80 p-3">
                            <div className="text-lg font-bold text-slate-900 tabular-nums">
                                {formatRM(metrics.outstandingPremium)}
                            </div>
                            <div className="text-[11px] text-slate-500">
                                premiums outstanding
                            </div>
                        </div>
                        <div className="rounded-xl border border-slate-200/70 bg-white/80 p-3">
                            <div className="text-lg font-bold text-slate-900 tabular-nums">
                                {metrics.openClaims}
                            </div>
                            <div className="text-[11px] text-slate-500">
                                open claims ·{' '}
                                {formatRM(metrics.openClaimsAmount)}
                            </div>
                        </div>
                        <div className="rounded-xl border border-slate-200/70 bg-white/80 p-3">
                            <div className="text-lg font-bold text-[#c86d51] tabular-nums">
                                {metrics.highExtremeRisks}
                            </div>
                            <div className="text-[11px] text-slate-500">
                                extreme / high risks
                            </div>
                        </div>
                        <div className="rounded-xl border border-slate-200/70 bg-white/80 p-3">
                            <div className="text-lg font-bold text-slate-900 tabular-nums">
                                {metrics.assetsWithoutInsurance}
                            </div>
                            <div className="text-[11px] text-slate-500">
                                assets without insurance
                            </div>
                        </div>
                    </div>
                );
            case 'renewals_60_days':
                return renewals60.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                        No renewals in the next 60 days.
                    </div>
                ) : (
                    <div className="space-y-2">
                        {renewals60.map((r) => (
                            <div
                                key={r.id}
                                className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white/80 px-3 py-2 text-xs"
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
                            </div>
                        ))}
                    </div>
                );
            case 'action_list':
                return renewals60.length === 0 &&
                    metrics.highExtremeRisks === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                        Nothing outstanding.
                    </div>
                ) : (
                    <div className="space-y-2 text-xs">
                        {renewals60.slice(0, 3).map((r) => (
                            <div
                                key={r.id}
                                className="flex items-center justify-between rounded-xl border border-amber-200/70 bg-amber-50/70 px-3 py-2"
                            >
                                <span className="font-medium text-slate-800">
                                    Follow up renewal: {r.policyNumber}
                                </span>
                                <Badge
                                    variant="outline"
                                    className="text-[10px]"
                                >
                                    {r.expiryDate}
                                </Badge>
                            </div>
                        ))}
                    </div>
                );
            case 'risk_heat_map':
                return (
                    <AlfaRiskHeatMap
                        cells={heatMapCells}
                        showAxes
                        onCellClick={(cell) =>
                            router.visit(
                                withClientQuery(
                                    `/risks?likelihood=${cell.likelihood}&impact=${cell.impact}`,
                                    clientCode,
                                ),
                            )
                        }
                    />
                );
            case 'record_declarations':
                return declarations.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                        No recent declarations recorded.
                    </div>
                ) : (
                    <div className="space-y-2">
                        {declarations.map((d) => (
                            <div
                                key={d.id}
                                className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white/80 px-3 py-2 text-xs"
                            >
                                <div>
                                    <span className="font-semibold text-slate-900">
                                        {d.record_reference}
                                    </span>{' '}
                                    <span className="text-slate-500">
                                        · {d.module} ({d.action})
                                    </span>
                                </div>
                                <span className="text-[11px] text-slate-500">
                                    {d.declarant_name} ·{' '}
                                    {formatShortDate(d.declaration_date)}
                                </span>
                            </div>
                        ))}
                    </div>
                );
        }
    };

    return (
        <>
            <Head title="Workspace" />

            <Tabs value={tab} onValueChange={setTab} className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <TabsList>
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="analysis">Analysis</TabsTrigger>
                        <TabsTrigger value="editing">Editing</TabsTrigger>
                    </TabsList>

                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            size="sm"
                            onClick={addPanel}
                            className="h-8 bg-[#114b58] text-white hover:bg-[#0d3a44]"
                        >
                            <Plus className="size-3.5" />
                            Add panel
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={resetLayout}
                            className="h-8 bg-white/85"
                        >
                            <RotateCcw className="size-3.5" />
                            Reset layout
                        </Button>
                    </div>
                </div>

                {showGuide && (
                    <div className="glass-card flex items-start justify-between gap-4 rounded-2xl px-4 py-3 text-xs">
                        <div className="space-y-1 text-slate-600">
                            <div className="font-semibold text-slate-900">
                                How to arrange panels
                            </div>
                            <p>
                                Switch any panel&apos;s view from its header
                                selector, maximize it for deep inspection, close
                                unused panels, or click{' '}
                                <span className="font-semibold">
                                    + Add panel
                                </span>{' '}
                                to bring one back.
                            </p>
                        </div>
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

                <TabsContent value={tab}>
                    <div className="grid gap-3.5 lg:grid-cols-2">
                        {currentPanels
                            .filter((p) => !maximizedId || maximizedId === p.id)
                            .map((panel) => {
                                const isMax = maximizedId === panel.id;
                                return (
                                    <div
                                        key={panel.id}
                                        className={`glass-card flex flex-col rounded-2xl p-4 ${
                                            isMax || currentPanels.length === 1
                                                ? 'lg:col-span-2'
                                                : ''
                                        }`}
                                    >
                                        <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-200/60 pb-2.5">
                                            <div className="flex items-center gap-2">
                                                <GripVertical className="size-3.5 text-slate-400" />
                                                <Select
                                                    value={panel.type}
                                                    onValueChange={(val) =>
                                                        changePanelType(
                                                            panel.id,
                                                            val as PanelType,
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger
                                                        size="sm"
                                                        className="h-7 border-slate-200/80 bg-white/80 text-xs font-semibold"
                                                    >
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {Object.entries(
                                                            PANEL_LABELS,
                                                        ).map(([k, label]) => (
                                                            <SelectItem
                                                                key={k}
                                                                value={k}
                                                            >
                                                                {label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div className="flex items-center gap-1">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-7 text-slate-500"
                                                    onClick={() =>
                                                        setMaximizedId(
                                                            isMax
                                                                ? null
                                                                : panel.id,
                                                        )
                                                    }
                                                    title={
                                                        isMax
                                                            ? 'Restore panel'
                                                            : 'Maximize panel'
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
                                                    title="Close panel"
                                                >
                                                    <X className="size-3.5" />
                                                </Button>
                                            </div>
                                        </div>

                                        {renderPanelBody(panel.type)}
                                    </div>
                                );
                            })}
                    </div>
                </TabsContent>
            </Tabs>
        </>
    );
}
