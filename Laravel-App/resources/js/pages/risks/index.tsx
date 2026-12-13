import { Head } from '@inertiajs/react';
import { Filter, Plus, RotateCcw, Search } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import {
    AlfaRiskHeatMap,
    type HeatMapCell,
} from '@/components/alfa-risk-heat-map';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

type RiskRow = {
    id: number;
    risk_code: string;
    title: string;
    category: string;
    likelihood: number;
    impact: number;
    risk_score: number;
    severity: string;
    risk_owner: string | null;
    mitigation_plan: string | null;
    status: string;
    client?: { id: number; code: string; name: string } | null;
};

const SCORING_GUIDE = [
    {
        score: 1,
        likelihood: 'Rare – may occur only in exceptional circumstances',
        impact: 'Insignificant – < RM 50k, no injury',
    },
    {
        score: 2,
        likelihood: 'Unlikely – could occur in 5–10 years',
        impact: 'Minor – RM 50k–250k, first aid',
    },
    {
        score: 3,
        likelihood: 'Possible – could occur in 2–5 years',
        impact: 'Moderate – RM 250k–1m, lost-time injury',
    },
    {
        score: 4,
        likelihood: 'Likely – expected within 1–2 years',
        impact: 'Major – RM 1m–5m, serious injury, regulator action',
    },
    {
        score: 5,
        likelihood: 'Almost certain – expected this year',
        impact: 'Severe – > RM 5m, fatality, licence at risk',
    },
];

const SEVERITY_BADGE: Record<string, string> = {
    extreme: 'border-rose-200 bg-rose-50 text-rose-700',
    high: 'border-orange-200 bg-orange-50 text-[#a64b2a]',
    medium: 'border-amber-200 bg-amber-50 text-amber-800',
    low: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

export default function RiskRegister({ risks }: { risks: RiskRow[] }) {
    const initialParams =
        typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search)
            : null;

    const [showClosed, setShowClosed] = React.useState(false);
    const [search, setSearch] = React.useState('');
    const [categoryFilter, setCategoryFilter] = React.useState('all');
    const [severityFilter, setSeverityFilter] = React.useState('all');
    const [statusFilter, setStatusFilter] = React.useState('all');
    const [selectedCell, setSelectedCell] = React.useState<{
        likelihood: number;
        impact: number;
    } | null>(() => {
        const l = Number(initialParams?.get('likelihood'));
        const i = Number(initialParams?.get('impact'));
        return l && i ? { likelihood: l, impact: i } : null;
    });

    const categories = React.useMemo(
        () => Array.from(new Set(risks.map((r) => r.category))).sort(),
        [risks],
    );

    const heatMapCells: HeatMapCell[] = React.useMemo(() => {
        const scoped = showClosed
            ? risks
            : risks.filter((r) => r.status === 'open');
        const cells: HeatMapCell[] = [];
        for (let l = 5; l >= 1; l--) {
            for (let i = 1; i <= 5; i++) {
                const score = l * i;
                const band =
                    score >= 20
                        ? 'Crit'
                        : score >= 10
                          ? 'High'
                          : score >= 5
                            ? 'Med'
                            : 'Low';
                cells.push({
                    likelihood: l,
                    impact: i,
                    score,
                    band,
                    count: scoped.filter(
                        (r) => r.likelihood === l && r.impact === i,
                    ).length,
                });
            }
        }
        return cells;
    }, [risks, showClosed]);

    const filteredRisks = React.useMemo(() => {
        const q = search.trim().toLowerCase();
        return risks.filter((r) => {
            if (!showClosed && r.status !== 'open' && statusFilter === 'all') {
                return false;
            }
            if (categoryFilter !== 'all' && r.category !== categoryFilter)
                return false;
            if (severityFilter !== 'all' && r.severity !== severityFilter)
                return false;
            if (statusFilter !== 'all' && r.status !== statusFilter)
                return false;
            if (
                selectedCell &&
                (r.likelihood !== selectedCell.likelihood ||
                    r.impact !== selectedCell.impact)
            )
                return false;
            if (!q) return true;
            return (
                r.risk_code.toLowerCase().includes(q) ||
                r.title.toLowerCase().includes(q) ||
                (r.risk_owner ?? '').toLowerCase().includes(q) ||
                (r.mitigation_plan ?? '').toLowerCase().includes(q)
            );
        });
    }, [
        risks,
        showClosed,
        search,
        categoryFilter,
        severityFilter,
        statusFilter,
        selectedCell,
    ]);

    const resetAll = () => {
        setSearch('');
        setCategoryFilter('all');
        setSeverityFilter('all');
        setStatusFilter('all');
        setSelectedCell(null);
    };

    return (
        <>
            <Head title="Corporate Risk Register" />

            <div className="space-y-3.5">
                {/* Heat Map + Risk Scoring Guide */}
                <div className="grid gap-3.5 lg:grid-cols-12">
                    <div className="glass-card rounded-2xl p-4 lg:col-span-5">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-sm font-semibold text-slate-900">
                                5 × 5 risk heat map
                            </h2>
                            <div className="flex items-center gap-3 text-xs">
                                <label className="flex cursor-pointer items-center gap-1.5 text-slate-600">
                                    <Checkbox
                                        checked={showClosed}
                                        onCheckedChange={(v) =>
                                            setShowClosed(Boolean(v))
                                        }
                                    />
                                    <span>Show closed risks</span>
                                </label>
                                <span className="text-[11px] text-slate-400">
                                    Click a cell to filter
                                </span>
                            </div>
                        </div>

                        <AlfaRiskHeatMap
                            cells={heatMapCells}
                            showAxes
                            selectedCell={selectedCell}
                            onCellClick={(cell) =>
                                setSelectedCell((prev) =>
                                    prev?.likelihood === cell.likelihood &&
                                    prev?.impact === cell.impact
                                        ? null
                                        : {
                                              likelihood: cell.likelihood,
                                              impact: cell.impact,
                                          },
                                )
                            }
                        />
                    </div>

                    <div className="glass-card rounded-2xl p-4 lg:col-span-7">
                        <h2 className="mb-2.5 text-sm font-semibold text-slate-900">
                            Risk scoring guide
                        </h2>
                        <Table caption="Risk scoring guide">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Score</TableHead>
                                    <TableHead>Likelihood (L)</TableHead>
                                    <TableHead>Impact (I)</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {SCORING_GUIDE.map((row) => (
                                    <TableRow key={row.score}>
                                        <TableCell className="font-semibold text-slate-900 tabular-nums">
                                            {row.score}
                                        </TableCell>
                                        <TableCell className="text-xs text-slate-600">
                                            {row.likelihood}
                                        </TableCell>
                                        <TableCell className="text-xs text-slate-600">
                                            {row.impact}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <p className="mt-2.5 text-[11px] text-slate-500">
                            Risk score = L × I. Bands: Low 1–4 · Medium 5–9 ·
                            High 10–16 · Extreme 20–25.
                        </p>
                    </div>
                </div>

                {/* Vertical Filter Panel + Table */}
                <div className="flex flex-col gap-3.5 lg:flex-row lg:items-start">
                    <aside className="glass-card w-full shrink-0 space-y-3 rounded-2xl p-3.5 lg:w-64">
                        <div className="flex items-center justify-between border-b border-slate-200/70 pb-2">
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                                <Filter className="size-3.5 text-[#114b58]" />
                                Filters
                            </span>
                            <button
                                type="button"
                                onClick={resetAll}
                                className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-900"
                            >
                                <RotateCcw className="size-3" />
                                Reset
                            </button>
                        </div>

                        <div className="space-y-2.5">
                            <div className="space-y-1">
                                <Label className="text-[11px] text-slate-500">
                                    Category
                                </Label>
                                <Select
                                    value={categoryFilter}
                                    onValueChange={setCategoryFilter}
                                >
                                    <SelectTrigger
                                        size="sm"
                                        className="h-8 w-full bg-white/85 text-xs"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All categories
                                        </SelectItem>
                                        {categories.map((cat) => (
                                            <SelectItem key={cat} value={cat}>
                                                {cat}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1">
                                <Label className="text-[11px] text-slate-500">
                                    Severity
                                </Label>
                                <Select
                                    value={severityFilter}
                                    onValueChange={setSeverityFilter}
                                >
                                    <SelectTrigger
                                        size="sm"
                                        className="h-8 w-full bg-white/85 text-xs"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All severities
                                        </SelectItem>
                                        <SelectItem value="extreme">
                                            Extreme
                                        </SelectItem>
                                        <SelectItem value="high">
                                            High
                                        </SelectItem>
                                        <SelectItem value="medium">
                                            Medium
                                        </SelectItem>
                                        <SelectItem value="low">Low</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1">
                                <Label className="text-[11px] text-slate-500">
                                    Status
                                </Label>
                                <Select
                                    value={statusFilter}
                                    onValueChange={setStatusFilter}
                                >
                                    <SelectTrigger
                                        size="sm"
                                        className="h-8 w-full bg-white/85 text-xs"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All statuses
                                        </SelectItem>
                                        <SelectItem value="open">
                                            Open
                                        </SelectItem>
                                        <SelectItem value="mitigated">
                                            Mitigated
                                        </SelectItem>
                                        <SelectItem value="closed">
                                            Closed
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </aside>

                    <div className="glass-card min-w-0 flex-1 rounded-2xl p-4">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
                            <div className="flex flex-1 items-center gap-2.5">
                                <div className="relative min-w-[210px] flex-1 sm:max-w-xs">
                                    <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
                                    <Input
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        placeholder="Search risk, owner, mitigation..."
                                        className="h-8 bg-white/85 pl-8 text-xs"
                                    />
                                </div>
                                <span className="text-xs text-slate-500">
                                    {filteredRisks.length} risks
                                    {selectedCell
                                        ? ` · L${selectedCell.likelihood}×I${selectedCell.impact}`
                                        : ''}
                                </span>
                            </div>

                            <Button
                                type="button"
                                size="sm"
                                className="h-8 bg-[#114b58] text-xs text-white hover:bg-[#0d3a44]"
                                onClick={() =>
                                    toast.info('Register risk form ready.')
                                }
                            >
                                <Plus className="size-3.5" />
                                Register risk
                            </Button>
                        </div>

                        <Table caption="Corporate Risk Register">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Code</TableHead>
                                    <TableHead>Risk Title</TableHead>
                                    <TableHead>Client</TableHead>
                                    <TableHead>Category</TableHead>
                                    <TableHead className="text-center">
                                        L × I
                                    </TableHead>
                                    <TableHead>Severity</TableHead>
                                    <TableHead>Owner</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredRisks.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={7}
                                            className="py-12 text-center text-xs text-slate-400"
                                        >
                                            No records match the current
                                            filters.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredRisks.map((r) => (
                                        <TableRow key={r.id}>
                                            <TableCell className="font-mono text-xs font-semibold text-[#114b58]">
                                                {r.risk_code}
                                            </TableCell>
                                            <TableCell className="font-medium text-slate-900">
                                                {r.title}
                                            </TableCell>
                                            <TableCell className="text-slate-600">
                                                {r.client?.code ?? '—'}
                                            </TableCell>
                                            <TableCell className="text-slate-600 capitalize">
                                                {r.category}
                                            </TableCell>
                                            <TableCell className="text-center font-mono text-xs tabular-nums">
                                                {r.likelihood} × {r.impact} (
                                                {r.risk_score})
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="outline"
                                                    className={cn(
                                                        'text-[10.5px] capitalize',
                                                        SEVERITY_BADGE[
                                                            r.severity
                                                        ] ?? '',
                                                    )}
                                                >
                                                    {r.severity}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-slate-600">
                                                {r.risk_owner || '—'}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </div>
        </>
    );
}
