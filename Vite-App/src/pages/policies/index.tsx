import { Head } from '@inertiajs/react';
import {
    FileSpreadsheet,
    Filter,
    MapPin,
    Plus,
    RotateCcw,
    Search,
} from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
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
import { downloadCsv, formatRM, formatShortDate } from '@/lib/formatters';
import { cn } from '@/lib/utils';

type PolicyRow = {
    id: number;
    policy_number: string;
    insurance_class: string;
    status: string;
    inception_date: string;
    expiry_date: string;
    sum_insured: string | number;
    annual_premium: string | number;
    payment_status: string;
    reminder_status: string;
    location_risk: string | null;
    latitude: string | null;
    longitude: string | null;
    client?: { id: number; code: string; name: string; status: string } | null;
    insurer?: { id: number; code: string; name: string } | null;
    account_manager?: { id: number; name: string } | null;
};

type PolicyRegisterProps = {
    policies: PolicyRow[];
    insurers: { id: number; code: string; name: string }[];
    managers: { id: number; name: string }[];
};

const STATUS_BADGE: Record<string, string> = {
    active: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    pending_renewal: 'border-amber-200 bg-amber-50 text-amber-800',
    lapsed: 'border-rose-200 bg-rose-50 text-rose-700',
    cancelled: 'border-slate-200 bg-slate-100 text-slate-600',
};

export default function PolicyRegister({
    policies,
    insurers,
    managers,
}: PolicyRegisterProps) {
    const [search, setSearch] = React.useState('');
    const [clientLifecycle, setClientLifecycle] = React.useState('all');
    const [classFilter, setClassFilter] = React.useState('all');
    const [insurerFilter, setInsurerFilter] = React.useState('all');
    const [statusFilter, setStatusFilter] = React.useState('all');
    const [managerFilter, setManagerFilter] = React.useState('all');
    const [reminderFilter, setReminderFilter] = React.useState('all');
    const [expiryFilter, setExpiryFilter] = React.useState('all');
    const [mapOpen, setMapOpen] = React.useState(false);

    const classes = React.useMemo(
        () =>
            Array.from(new Set(policies.map((p) => p.insurance_class))).sort(),
        [policies],
    );

    const filteredPolicies = React.useMemo(() => {
        const q = search.trim().toLowerCase();
        const today = new Date('2026-12-09T00:00:00');
        return policies.filter((p) => {
            if (
                clientLifecycle !== 'all' &&
                p.client?.status !== clientLifecycle
            )
                return false;
            if (classFilter !== 'all' && p.insurance_class !== classFilter)
                return false;
            if (
                insurerFilter !== 'all' &&
                String(p.insurer?.id) !== insurerFilter
            )
                return false;
            if (statusFilter !== 'all' && p.status !== statusFilter)
                return false;
            if (
                managerFilter !== 'all' &&
                String(p.account_manager?.id) !== managerFilter
            )
                return false;
            if (
                reminderFilter !== 'all' &&
                p.reminder_status !== reminderFilter
            )
                return false;
            if (expiryFilter !== 'all' && p.expiry_date) {
                const exp = new Date(p.expiry_date);
                const diffDays = Math.ceil(
                    (exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
                );
                if (expiryFilter === '30' && diffDays > 30) return false;
                if (expiryFilter === '60' && diffDays > 60) return false;
                if (expiryFilter === '90' && diffDays > 90) return false;
            }
            if (!q) return true;
            return (
                p.policy_number.toLowerCase().includes(q) ||
                p.insurance_class.toLowerCase().includes(q) ||
                (p.client?.name ?? '').toLowerCase().includes(q) ||
                (p.insurer?.name ?? '').toLowerCase().includes(q)
            );
        });
    }, [
        policies,
        search,
        clientLifecycle,
        classFilter,
        insurerFilter,
        statusFilter,
        managerFilter,
        reminderFilter,
        expiryFilter,
    ]);

    const totalPremium = filteredPolicies.reduce(
        (sum, p) => sum + Number(p.annual_premium ?? 0),
        0,
    );

    const resetFilters = () => {
        setSearch('');
        setClientLifecycle('all');
        setClassFilter('all');
        setInsurerFilter('all');
        setStatusFilter('all');
        setManagerFilter('all');
        setReminderFilter('all');
        setExpiryFilter('all');
    };

    const handleExport = () => {
        downloadCsv(
            'alfa_policy_register.csv',
            [
                'Policy No.',
                'Client',
                'Class',
                'Insurer',
                'Sum Insured (RM)',
                'Annual Premium (RM)',
                'Expiry Date',
                'Status',
            ],
            filteredPolicies.map((p) => [
                p.policy_number,
                p.client?.name ?? '',
                p.insurance_class,
                p.insurer?.code ?? '',
                p.sum_insured,
                p.annual_premium,
                p.expiry_date,
                p.status,
            ]),
        );
        toast.success('Policy register exported to CSV.');
    };

    return (
        <>
            <Head title="Insurance Policy Register" />

            {/* Guide pages 6-7: Vertical Filters on Left, Table + Action Buttons on Right */}
            <div className="flex flex-col gap-3.5 lg:flex-row lg:items-start">
                <aside className="glass-card w-full shrink-0 space-y-3 rounded-2xl p-3.5 lg:w-64">
                    <div className="flex items-center justify-between border-b border-slate-200/70 pb-2">
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                            <Filter className="size-3.5 text-[#114b58]" />
                            Filters
                        </span>
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-900"
                        >
                            <RotateCcw className="size-3" />
                            Reset
                        </button>
                    </div>

                    <div className="space-y-2.5">
                        <div className="space-y-1">
                            <Label className="text-[11px] text-slate-500">
                                Client relationship
                            </Label>
                            <Select
                                value={clientLifecycle}
                                onValueChange={setClientLifecycle}
                            >
                                <SelectTrigger
                                    size="sm"
                                    className="h-8 w-full bg-white/85 text-xs"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        New &amp; existing clients
                                    </SelectItem>
                                    <SelectItem value="new_client">
                                        New clients only
                                    </SelectItem>
                                    <SelectItem value="existing_client">
                                        Existing clients only
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1">
                            <Label className="text-[11px] text-slate-500">
                                Insurance class
                            </Label>
                            <Select
                                value={classFilter}
                                onValueChange={setClassFilter}
                            >
                                <SelectTrigger
                                    size="sm"
                                    className="h-8 w-full bg-white/85 text-xs"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All classes
                                    </SelectItem>
                                    {classes.map((cls) => (
                                        <SelectItem key={cls} value={cls}>
                                            {cls}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1">
                            <Label className="text-[11px] text-slate-500">
                                Insurer
                            </Label>
                            <Select
                                value={insurerFilter}
                                onValueChange={setInsurerFilter}
                            >
                                <SelectTrigger
                                    size="sm"
                                    className="h-8 w-full bg-white/85 text-xs"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All insurers
                                    </SelectItem>
                                    {insurers.map((ins) => (
                                        <SelectItem
                                            key={ins.id}
                                            value={String(ins.id)}
                                        >
                                            {ins.code} · {ins.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1">
                            <Label className="text-[11px] text-slate-500">
                                Policy status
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
                                    <SelectItem value="active">
                                        Active
                                    </SelectItem>
                                    <SelectItem value="pending_renewal">
                                        Pending renewal
                                    </SelectItem>
                                    <SelectItem value="lapsed">
                                        Lapsed
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1">
                            <Label className="text-[11px] text-slate-500">
                                Account manager
                            </Label>
                            <Select
                                value={managerFilter}
                                onValueChange={setManagerFilter}
                            >
                                <SelectTrigger
                                    size="sm"
                                    className="h-8 w-full bg-white/85 text-xs"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All account managers
                                    </SelectItem>
                                    {managers.map((m) => (
                                        <SelectItem
                                            key={m.id}
                                            value={String(m.id)}
                                        >
                                            {m.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1">
                            <Label className="text-[11px] text-slate-500">
                                Reminder status
                            </Label>
                            <Select
                                value={reminderFilter}
                                onValueChange={setReminderFilter}
                            >
                                <SelectTrigger
                                    size="sm"
                                    className="h-8 w-full bg-white/85 text-xs"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Any reminder status
                                    </SelectItem>
                                    <SelectItem value="sent">Sent</SelectItem>
                                    <SelectItem value="scheduled">
                                        Scheduled
                                    </SelectItem>
                                    <SelectItem value="none">None</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1">
                            <Label className="text-[11px] text-slate-500">
                                Expiry window
                            </Label>
                            <Select
                                value={expiryFilter}
                                onValueChange={setExpiryFilter}
                            >
                                <SelectTrigger
                                    size="sm"
                                    className="h-8 w-full bg-white/85 text-xs"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Any expiry
                                    </SelectItem>
                                    <SelectItem value="30">
                                        Within 30 days
                                    </SelectItem>
                                    <SelectItem value="60">
                                        Within 60 days
                                    </SelectItem>
                                    <SelectItem value="90">
                                        Within 90 days
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </aside>

                <div className="glass-card min-w-0 flex-1 rounded-2xl p-4">
                    {/* Table Header Toolbar */}
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
                        <div className="flex flex-1 items-center gap-2.5">
                            <div className="relative min-w-[210px] flex-1 sm:max-w-xs">
                                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search policy no., insurer, class..."
                                    className="h-8 bg-white/85 pl-8 text-xs"
                                />
                            </div>
                            <span className="hidden text-xs text-slate-500 xl:inline">
                                {filteredPolicies.length} policies · total
                                premium{' '}
                                <span className="font-semibold text-slate-800">
                                    {formatRM(totalPremium)}
                                </span>
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="h-8 bg-white/85 text-xs"
                                onClick={handleExport}
                            >
                                <FileSpreadsheet className="size-3.5" />
                                Export client details to Excel
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="h-8 bg-white/85 text-xs"
                                onClick={() => setMapOpen(true)}
                            >
                                <MapPin className="size-3.5" />
                                Map
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                className="h-8 bg-[#114b58] text-xs text-white hover:bg-[#0d3a44]"
                                onClick={() =>
                                    toast.info('New policy wizard ready.')
                                }
                            >
                                <Plus className="size-3.5" />
                                Add policy
                            </Button>
                        </div>
                    </div>

                    <Table caption="Insurance Policy Register">
                        <TableHeader>
                            <TableRow>
                                <TableHead>Policy No.</TableHead>
                                <TableHead>Client</TableHead>
                                <TableHead>Class</TableHead>
                                <TableHead>Insurer</TableHead>
                                <TableHead className="text-right">
                                    Sum Insured
                                </TableHead>
                                <TableHead className="text-right">
                                    Annual Premium
                                </TableHead>
                                <TableHead>Expiry</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredPolicies.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={8}
                                        className="py-12 text-center text-xs text-slate-400"
                                    >
                                        No records match the current filters.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredPolicies.map((p) => (
                                    <TableRow key={p.id}>
                                        <TableCell className="font-mono text-xs font-semibold text-[#114b58]">
                                            {p.policy_number}
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium text-slate-900">
                                                {p.client?.name ?? '—'}
                                            </div>
                                            <div className="text-[11px] text-slate-500">
                                                {p.client?.code}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-slate-700">
                                            {p.insurance_class}
                                        </TableCell>
                                        <TableCell>
                                            <span className="font-medium text-slate-800">
                                                {p.insurer?.code ?? '—'}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right font-medium tabular-nums">
                                            {formatRM(p.sum_insured)}
                                        </TableCell>
                                        <TableCell className="text-right font-semibold text-slate-900 tabular-nums">
                                            {formatRM(p.annual_premium)}
                                        </TableCell>
                                        <TableCell className="whitespace-nowrap text-slate-600">
                                            {formatShortDate(p.expiry_date)}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={cn(
                                                    'text-[10.5px] capitalize',
                                                    STATUS_BADGE[p.status] ??
                                                        'border-slate-200 bg-slate-50',
                                                )}
                                            >
                                                {p.status.replace('_', ' ')}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            <Dialog open={mapOpen} onOpenChange={setMapOpen}>
                <DialogContent className="glass-card max-w-xl border-slate-200/80">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <MapPin className="size-4 text-[#114b58]" />
                            Insured Risk Locations
                        </DialogTitle>
                        <DialogDescription>
                            Geotagged locations across {filteredPolicies.length}{' '}
                            filtered policies.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="max-h-72 space-y-2 overflow-y-auto">
                        {filteredPolicies.map((p) => (
                            <div
                                key={p.id}
                                className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white/80 px-3 py-2 text-xs"
                            >
                                <div className="min-w-0">
                                    <div className="font-semibold text-slate-900">
                                        {p.policy_number} · {p.client?.code}
                                    </div>
                                    <div className="truncate text-slate-500">
                                        {p.location_risk || 'Malaysia-wide'}
                                    </div>
                                </div>
                                <span className="shrink-0 font-mono text-[11px] text-slate-500">
                                    {p.latitude && p.longitude
                                        ? `${Number(p.latitude).toFixed(3)}, ${Number(p.longitude).toFixed(3)}`
                                        : '—'}
                                </span>
                            </div>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
