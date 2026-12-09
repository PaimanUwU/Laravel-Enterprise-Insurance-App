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
import { formatRM, formatShortDate } from '@/lib/formatters';
import { cn } from '@/lib/utils';

type ClaimRow = {
    id: number;
    claim_ref: string;
    description: string;
    claimed_amount: string | number;
    settled_amount: string | number;
    status: string;
    is_closed: boolean;
    notified_date: string;
    client?: { id: number; code: string; name: string } | null;
    policy?: {
        id: number;
        policy_number: string;
        insurance_class: string;
    } | null;
    insurer?: { id: number; code: string; name: string } | null;
};

const WORKFLOW_STAGES = [
    { key: 'notified', label: 'Notified' },
    { key: 'documents_pending', label: 'Documents Pending' },
    { key: 'under_assessment', label: 'Under Assessment' },
    { key: 'offer_received', label: 'Offer Received' },
    { key: 'settled', label: 'Settled' },
    { key: 'rejected', label: 'Rejected' },
];

export default function ClaimsTracking({ claims }: { claims: ClaimRow[] }) {
    const [search, setSearch] = React.useState('');
    const [stageFilter, setStageFilter] = React.useState('all');
    const [closedFilter, setClosedFilter] = React.useState('all');

    const openClaims = claims.filter((c) => !c.is_closed);
    const openOutstanding = openClaims.reduce(
        (sum, c) => sum + Number(c.claimed_amount ?? 0),
        0,
    );
    const settledToDate = claims
        .filter((c) => c.status === 'settled')
        .reduce(
            (sum, c) => sum + Number(c.settled_amount || c.claimed_amount || 0),
            0,
        );

    const filteredClaims = React.useMemo(() => {
        const q = search.trim().toLowerCase();
        return claims.filter((c) => {
            if (stageFilter !== 'all' && c.status !== stageFilter) return false;
            if (closedFilter === 'open' && c.is_closed) return false;
            if (closedFilter === 'closed' && !c.is_closed) return false;
            if (!q) return true;
            return (
                c.claim_ref.toLowerCase().includes(q) ||
                c.description.toLowerCase().includes(q) ||
                (c.policy?.policy_number ?? '').toLowerCase().includes(q) ||
                (c.client?.name ?? '').toLowerCase().includes(q)
            );
        });
    }, [claims, search, stageFilter, closedFilter]);

    return (
        <>
            <Head title="Claims Tracking" />

            <div className="space-y-3.5">
                {/* Claims Workflow Stepper Card */}
                <div className="glass-card rounded-2xl p-4">
                    <div className="mb-3 flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-slate-900">
                            Claims workflow
                        </h2>
                        <span className="text-[11px] text-slate-400">
                            Click a stage to filter
                        </span>
                    </div>

                    <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
                        {WORKFLOW_STAGES.map((stage) => {
                            const stageClaims = claims.filter(
                                (c) => c.status === stage.key,
                            );
                            const stageTotal = stageClaims.reduce(
                                (sum, c) => sum + Number(c.claimed_amount ?? 0),
                                0,
                            );
                            const active = stageFilter === stage.key;
                            const isRejected = stage.key === 'rejected';
                            return (
                                <button
                                    key={stage.key}
                                    type="button"
                                    onClick={() =>
                                        setStageFilter(
                                            active ? 'all' : stage.key,
                                        )
                                    }
                                    className={cn(
                                        'cursor-pointer rounded-xl border p-3 text-left transition-all',
                                        isRejected
                                            ? 'border-rose-200/80 bg-rose-50/75 hover:bg-rose-50'
                                            : 'border-slate-200/80 bg-white/80 hover:border-[#114b58]/30 hover:bg-white',
                                        active &&
                                            'ring-2 ring-[#114b58] ring-offset-1',
                                    )}
                                >
                                    <div className="text-lg font-bold text-slate-900 tabular-nums">
                                        {stageClaims.length}
                                    </div>
                                    <div className="mt-0.5 text-xs font-medium text-slate-700">
                                        {stage.label}
                                    </div>
                                    <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
                                        {formatRM(stageTotal)}
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    <div className="mt-3 text-xs text-slate-500">
                        Open claims:{' '}
                        <strong className="text-slate-800">
                            {openClaims.length}
                        </strong>{' '}
                        · {formatRM(openOutstanding)} outstanding · Settled to
                        date:{' '}
                        <strong className="text-emerald-700">
                            {formatRM(settledToDate)}
                        </strong>
                    </div>
                </div>

                {/* Vertical Filter + Table */}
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
                                    setStageFilter('all');
                                    setClosedFilter('all');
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
                                    Workflow stage
                                </Label>
                                <Select
                                    value={stageFilter}
                                    onValueChange={setStageFilter}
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
                                        {WORKFLOW_STAGES.map((s) => (
                                            <SelectItem
                                                key={s.key}
                                                value={s.key}
                                            >
                                                {s.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1">
                                <Label className="text-[11px] text-slate-500">
                                    State
                                </Label>
                                <Select
                                    value={closedFilter}
                                    onValueChange={setClosedFilter}
                                >
                                    <SelectTrigger
                                        size="sm"
                                        className="h-8 w-full bg-white/85 text-xs"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Open &amp; closed
                                        </SelectItem>
                                        <SelectItem value="open">
                                            Open only
                                        </SelectItem>
                                        <SelectItem value="closed">
                                            Closed only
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
                                        placeholder="Search claim ref, policy, description..."
                                        className="h-8 bg-white/85 pl-8 text-xs"
                                    />
                                </div>
                                <span className="text-xs text-slate-500">
                                    {filteredClaims.length} claims
                                </span>
                            </div>

                            <Button
                                type="button"
                                size="sm"
                                className="h-8 bg-[#114b58] text-xs text-white hover:bg-[#0d3a44]"
                                onClick={() =>
                                    toast.info('New claim form ready.')
                                }
                            >
                                <Plus className="size-3.5" />
                                New claim
                            </Button>
                        </div>

                        <Table caption="Claims Tracking">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Claim Ref</TableHead>
                                    <TableHead>Client</TableHead>
                                    <TableHead>Policy</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead className="text-right">
                                        Claimed
                                    </TableHead>
                                    <TableHead>Notified</TableHead>
                                    <TableHead>Stage</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredClaims.length === 0 ? (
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
                                    filteredClaims.map((c) => (
                                        <TableRow key={c.id}>
                                            <TableCell className="font-mono text-xs font-semibold text-[#114b58]">
                                                {c.claim_ref}
                                            </TableCell>
                                            <TableCell>
                                                {c.client?.code ?? '—'}
                                            </TableCell>
                                            <TableCell className="font-mono text-xs text-slate-600">
                                                {c.policy?.policy_number ?? '—'}
                                            </TableCell>
                                            <TableCell className="max-w-[260px] truncate text-slate-800">
                                                {c.description}
                                            </TableCell>
                                            <TableCell className="text-right font-semibold tabular-nums">
                                                {formatRM(c.claimed_amount)}
                                            </TableCell>
                                            <TableCell className="whitespace-nowrap text-slate-600">
                                                {formatShortDate(
                                                    c.notified_date,
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="outline"
                                                    className="text-[10.5px] capitalize"
                                                >
                                                    {c.status.replace('_', ' ')}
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
