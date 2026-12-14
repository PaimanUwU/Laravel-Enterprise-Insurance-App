import { Head } from '@inertiajs/react';
import { Filter, Plus, RotateCcw, Search } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { formatRM } from '@/lib/formatters';
import { cn } from '@/lib/utils';

type AssetRow = {
    id: number;
    asset_code: string;
    name: string;
    asset_type: string;
    location: string | null;
    recorded_value: string | number;
    insured_value: string | number;
    coverage_status: string;
    review_status: string;
    client?: { id: number; code: string; name: string } | null;
    policy?: { id: number; policy_number: string } | null;
};

const COVERAGE_BADGE: Record<string, string> = {
    adequately_insured: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    under_insured: 'border-amber-200 bg-amber-50 text-amber-800',
    uninsured: 'border-rose-200 bg-rose-50 text-rose-700',
    expired: 'border-rose-200 bg-rose-50 text-rose-700',
};

export default function AssetManagement({ assets }: { assets: AssetRow[] }) {
    const [search, setSearch] = React.useState('');
    const [typeFilter, setTypeFilter] = React.useState('all');
    const [reviewFilter, setReviewFilter] = React.useState('all');
    const [coverageFilter, setCoverageFilter] = React.useState('all');

    const assetTypes = React.useMemo(
        () => Array.from(new Set(assets.map((a) => a.asset_type))).sort(),
        [assets],
    );

    const totalRecorded = assets.reduce(
        (sum, a) => sum + Number(a.recorded_value ?? 0),
        0,
    );
    const totalInsured = assets.reduce(
        (sum, a) => sum + Number(a.insured_value ?? 0),
        0,
    );
    const uninsuredAssets = assets.filter(
        (a) => a.coverage_status === 'uninsured',
    );
    const exposedValue = uninsuredAssets.reduce(
        (sum, a) => sum + Number(a.recorded_value ?? 0),
        0,
    );
    const coverageIssuesCount = assets.filter((a) =>
        ['under_insured', 'uninsured', 'expired'].includes(a.coverage_status),
    ).length;
    const insuredPct =
        totalRecorded > 0
            ? Math.round((totalInsured / totalRecorded) * 100)
            : 0;

    const valueByType = React.useMemo(() => {
        const grouped: Record<string, number> = {};
        for (const a of assets) {
            grouped[a.asset_type] =
                (grouped[a.asset_type] ?? 0) + Number(a.recorded_value ?? 0);
        }
        return Object.entries(grouped).sort((a, b) => b[1] - a[1]);
    }, [assets]);

    const filteredAssets = React.useMemo(() => {
        const q = search.trim().toLowerCase();
        return assets.filter((a) => {
            if (typeFilter !== 'all' && a.asset_type !== typeFilter)
                return false;
            if (reviewFilter !== 'all' && a.review_status !== reviewFilter)
                return false;
            if (
                coverageFilter !== 'all' &&
                a.coverage_status !== coverageFilter
            )
                return false;
            if (!q) return true;
            return (
                a.asset_code.toLowerCase().includes(q) ||
                a.name.toLowerCase().includes(q) ||
                (a.location ?? '').toLowerCase().includes(q)
            );
        });
    }, [assets, search, typeFilter, reviewFilter, coverageFilter]);

    return (
        <>
            <Head title="Asset Management" />

            <div className="space-y-3.5">
                {/* 4 KPI Cards */}
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="glass-card rounded-2xl p-4">
                        <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            Recorded Asset Value
                        </div>
                        <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                            {formatRM(totalRecorded)}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                            {assets.length} assets
                        </div>
                    </div>

                    <div className="glass-card rounded-2xl p-4">
                        <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            Insured Value
                        </div>
                        <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                            {formatRM(totalInsured)}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                            {insuredPct}% of value · capped at policy limits
                        </div>
                    </div>

                    <div className="glass-card rounded-2xl p-4">
                        <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            No Insurance Recorded
                        </div>
                        <div className="mt-2 text-2xl font-bold text-[#c86d51] tabular-nums">
                            {uninsuredAssets.length}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                            {formatRM(exposedValue)} exposed
                        </div>
                    </div>

                    <div className="glass-card rounded-2xl p-4">
                        <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            Coverage Issues
                        </div>
                        <div className="mt-2 text-2xl font-bold text-rose-600 tabular-nums">
                            {coverageIssuesCount}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                            Under-insured, expired or uninsured
                        </div>
                    </div>
                </div>

                {/* Recorded Value By Asset Type */}
                <div className="glass-card rounded-2xl p-4">
                    <h2 className="mb-3 text-sm font-semibold text-slate-900">
                        Recorded value by asset type
                    </h2>
                    {valueByType.length === 0 ? (
                        <p className="text-xs text-slate-400">
                            No asset categories recorded.
                        </p>
                    ) : (
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {valueByType.map(([type, val]) => (
                                <div
                                    key={type}
                                    className="rounded-xl border border-slate-200/70 bg-white/80 p-3"
                                >
                                    <div className="text-[11px] font-medium text-slate-500 capitalize">
                                        {type.replace('_', ' ')}
                                    </div>
                                    <div className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                                        {formatRM(val)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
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
                                onClick={() => {
                                    setSearch('');
                                    setTypeFilter('all');
                                    setReviewFilter('all');
                                    setCoverageFilter('all');
                                }}
                                className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-900"
                            >
                                <RotateCcw className="size-3" />
                                Reset
                            </button>
                        </div>

                        <div className="space-y-2.5">
                            <div className="space-y-1">
                                <Label className="text-[11px] text-slate-500">
                                    Asset type
                                </Label>
                                <Select
                                    value={typeFilter}
                                    onValueChange={setTypeFilter}
                                >
                                    <SelectTrigger
                                        size="sm"
                                        className="h-8 w-full bg-white/85 text-xs"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All types
                                        </SelectItem>
                                        {assetTypes.map((t) => (
                                            <SelectItem key={t} value={t}>
                                                {t.replace('_', ' ')}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1">
                                <Label className="text-[11px] text-slate-500">
                                    Review status
                                </Label>
                                <Select
                                    value={reviewFilter}
                                    onValueChange={setReviewFilter}
                                >
                                    <SelectTrigger
                                        size="sm"
                                        className="h-8 w-full bg-white/85 text-xs"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All review statuses
                                        </SelectItem>
                                        <SelectItem value="reviewed">
                                            Reviewed
                                        </SelectItem>
                                        <SelectItem value="pending_review">
                                            Pending review
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1">
                                <Label className="text-[11px] text-slate-500">
                                    Coverage
                                </Label>
                                <Select
                                    value={coverageFilter}
                                    onValueChange={setCoverageFilter}
                                >
                                    <SelectTrigger
                                        size="sm"
                                        className="h-8 w-full bg-white/85 text-xs"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All coverage
                                        </SelectItem>
                                        <SelectItem value="adequately_insured">
                                            Adequately insured
                                        </SelectItem>
                                        <SelectItem value="under_insured">
                                            Under-insured
                                        </SelectItem>
                                        <SelectItem value="uninsured">
                                            Uninsured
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
                                        placeholder="Search asset, ID, location..."
                                        className="h-8 bg-white/85 pl-8 text-xs"
                                    />
                                </div>
                                <span className="text-xs text-slate-500">
                                    {filteredAssets.length} assets
                                </span>
                            </div>

                            <Button
                                type="button"
                                size="sm"
                                className="h-8 bg-[#114b58] text-xs text-white hover:bg-[#0d3a44]"
                                onClick={() =>
                                    toast.info('Add asset dialog ready.')
                                }
                            >
                                <Plus className="size-3.5" />
                                Add asset
                            </Button>
                        </div>

                        <Table caption="Asset Management">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Code</TableHead>
                                    <TableHead>Asset Name</TableHead>
                                    <TableHead>Client</TableHead>
                                    <TableHead>Location</TableHead>
                                    <TableHead className="text-right">
                                        Recorded Value
                                    </TableHead>
                                    <TableHead className="text-right">
                                        Insured Value
                                    </TableHead>
                                    <TableHead>Coverage</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredAssets.length === 0 ? (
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
                                    filteredAssets.map((a) => (
                                        <TableRow key={a.id}>
                                            <TableCell className="font-mono text-xs font-semibold text-[#114b58]">
                                                {a.asset_code}
                                            </TableCell>
                                            <TableCell className="font-medium text-slate-900">
                                                {a.name}
                                            </TableCell>
                                            <TableCell className="text-slate-600">
                                                {a.client?.code ?? '—'}
                                            </TableCell>
                                            <TableCell className="max-w-[200px] truncate text-slate-600">
                                                {a.location || '—'}
                                            </TableCell>
                                            <TableCell className="text-right font-medium tabular-nums">
                                                {formatRM(a.recorded_value)}
                                            </TableCell>
                                            <TableCell className="text-right font-semibold tabular-nums">
                                                {formatRM(a.insured_value)}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="outline"
                                                    className={cn(
                                                        'text-[10.5px] capitalize',
                                                        COVERAGE_BADGE[
                                                            a.coverage_status
                                                        ] ?? '',
                                                    )}
                                                >
                                                    {a.coverage_status.replace(
                                                        '_',
                                                        ' ',
                                                    )}
                                                </Badge>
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
