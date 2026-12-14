import { Head } from '@inertiajs/react';
import { Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import * as React from 'react';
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
import { formatRM, formatShortDate } from '@/lib/formatters';

type PolicyPaymentRow = {
    id: number;
    policy_number: string;
    insurance_class: string;
    payment_term_type: string;
    payment_term_days: number;
    payment_due_date: string | null;
    payment_status: string;
    total_payable: string | number;
    paid_amount: string | number;
    client?: { code: string; name: string } | null;
    insurer?: { code: string } | null;
};

type PaymentTermRow = {
    id: number;
    insurance_class: string;
    term_type: string;
    days: number;
    notes: string | null;
};

type PaymentRecordRow = {
    id: number;
    amount: string | number;
    payment_date: string;
};

export default function PremiumPayments({
    policies,
    paymentTerms,
    recentPayments,
}: {
    policies: PolicyPaymentRow[];
    paymentTerms: PaymentTermRow[];
    recentPayments: PaymentRecordRow[];
}) {
    const [search, setSearch] = React.useState('');
    const [statusFilter, setStatusFilter] = React.useState('unpaid');
    const [termFilter, setTermFilter] = React.useState('all');
    const [termsOpen, setTermsOpen] = React.useState(false);

    const today = new Date('2026-12-09T00:00:00');
    const in14Days = new Date(today);
    in14Days.setDate(in14Days.getDate() + 14);

    const unpaid = policies.filter((p) =>
        ['unpaid', 'part_paid', 'overdue'].includes(p.payment_status),
    );
    const outstandingTotal = unpaid.reduce(
        (sum, p) =>
            sum + Math.max(0, Number(p.total_payable) - Number(p.paid_amount)),
        0,
    );
    const due14 = unpaid.filter((p) => {
        if (!p.payment_due_date) return false;
        const d = new Date(p.payment_due_date);
        return d >= today && d <= in14Days;
    });
    const due14Total = due14.reduce(
        (sum, p) =>
            sum + Math.max(0, Number(p.total_payable) - Number(p.paid_amount)),
        0,
    );
    const pastDeadline = unpaid.filter(
        (p) => p.payment_due_date && new Date(p.payment_due_date) < today,
    );
    const pastDeadlineTotal = pastDeadline.reduce(
        (sum, p) =>
            sum + Math.max(0, Number(p.total_payable) - Number(p.paid_amount)),
        0,
    );
    const receivedTotal = recentPayments.reduce(
        (sum, r) => sum + Number(r.amount ?? 0),
        0,
    );

    const filtered = React.useMemo(() => {
        const q = search.trim().toLowerCase();
        return policies.filter((p) => {
            if (
                statusFilter === 'unpaid' &&
                !['unpaid', 'part_paid', 'overdue'].includes(p.payment_status)
            )
                return false;
            if (statusFilter === 'paid' && p.payment_status !== 'paid')
                return false;
            if (termFilter !== 'all' && p.payment_term_type !== termFilter)
                return false;
            if (!q) return true;
            return (
                p.policy_number.toLowerCase().includes(q) ||
                p.insurance_class.toLowerCase().includes(q) ||
                (p.client?.name ?? '').toLowerCase().includes(q)
            );
        });
    }, [policies, search, statusFilter, termFilter]);

    return (
        <>
            <Head title="Premium Payments" />

            <div className="space-y-3.5">
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="glass-card rounded-2xl p-4">
                        <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            Outstanding Premium
                        </div>
                        <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                            {formatRM(outstandingTotal)}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                            {unpaid.length} policies
                        </div>
                    </div>

                    <div className="glass-card rounded-2xl p-4">
                        <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            Due Within 14 Days
                        </div>
                        <div className="mt-2 text-2xl font-bold text-[#c86d51] tabular-nums">
                            {formatRM(due14Total)}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                            {due14.length} policies
                        </div>
                    </div>

                    <div className="glass-card rounded-2xl p-4">
                        <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            Past Payment Deadline
                        </div>
                        <div className="mt-2 text-2xl font-bold text-rose-600 tabular-nums">
                            {formatRM(pastDeadlineTotal)}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                            {pastDeadline.length} policies – cover at risk
                        </div>
                    </div>

                    <div className="glass-card rounded-2xl p-4">
                        <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            Received – Last 30 Days
                        </div>
                        <div className="mt-2 text-2xl font-bold text-emerald-700 tabular-nums">
                            {formatRM(receivedTotal)}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                            Recorded payments
                        </div>
                    </div>
                </div>

                {/* Payment Terms Explainer */}
                <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 text-xs">
                    <p className="max-w-4xl leading-relaxed text-slate-600">
                        <strong>How due dates are worked out:</strong> Premium
                        warranty – premium must be received within the stated
                        number of days from the start of the policy period
                        (default 60 days for non-motor classes). Cash before
                        cover – premium payable before cover starts (default 7
                        days grace for motor).
                    </p>
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-8 shrink-0 bg-white/85 text-xs"
                        onClick={() => setTermsOpen(true)}
                    >
                        <SlidersHorizontal className="size-3.5" />
                        Edit payment terms by class
                    </Button>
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
                                    setStatusFilter('unpaid');
                                    setTermFilter('all');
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
                                    Payment status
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
                                        <SelectItem value="unpaid">
                                            Unpaid / part paid
                                        </SelectItem>
                                        <SelectItem value="paid">
                                            Paid only
                                        </SelectItem>
                                        <SelectItem value="all">
                                            All policies
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1">
                                <Label className="text-[11px] text-slate-500">
                                    Payment terms
                                </Label>
                                <Select
                                    value={termFilter}
                                    onValueChange={setTermFilter}
                                >
                                    <SelectTrigger
                                        size="sm"
                                        className="h-8 w-full bg-white/85 text-xs"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            All payment terms
                                        </SelectItem>
                                        <SelectItem value="premium_warranty">
                                            Premium warranty
                                        </SelectItem>
                                        <SelectItem value="cash_before_cover">
                                            Cash before cover
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </aside>

                    <div className="glass-card min-w-0 flex-1 rounded-2xl p-4">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
                            <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search policy no., class, insurer..."
                                    className="h-8 bg-white/85 pl-8 text-xs"
                                />
                            </div>
                            <span className="text-xs text-slate-500">
                                {filtered.length} policies
                            </span>
                        </div>

                        <Table caption="Premium Payments">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Policy No.</TableHead>
                                    <TableHead>Client</TableHead>
                                    <TableHead>Class</TableHead>
                                    <TableHead>Terms</TableHead>
                                    <TableHead>Due Date</TableHead>
                                    <TableHead className="text-right">
                                        Total Payable
                                    </TableHead>
                                    <TableHead className="text-right">
                                        Balance
                                    </TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filtered.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={8}
                                            className="py-12 text-center text-xs text-slate-400"
                                        >
                                            No records match the current
                                            filters.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filtered.map((p) => {
                                        const bal = Math.max(
                                            0,
                                            Number(p.total_payable) -
                                                Number(p.paid_amount),
                                        );
                                        return (
                                            <TableRow key={p.id}>
                                                <TableCell className="font-mono text-xs font-semibold text-[#114b58]">
                                                    {p.policy_number}
                                                </TableCell>
                                                <TableCell>
                                                    {p.client?.code ?? '—'}
                                                </TableCell>
                                                <TableCell>
                                                    {p.insurance_class}
                                                </TableCell>
                                                <TableCell className="text-xs text-slate-600 capitalize">
                                                    {p.payment_term_type.replaceAll(
                                                        '_',
                                                        ' ',
                                                    )}{' '}
                                                    ({p.payment_term_days}d)
                                                </TableCell>
                                                <TableCell className="whitespace-nowrap">
                                                    {formatShortDate(
                                                        p.payment_due_date,
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right tabular-nums">
                                                    {formatRM(p.total_payable)}
                                                </TableCell>
                                                <TableCell className="text-right font-semibold tabular-nums">
                                                    {formatRM(bal)}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant="outline"
                                                        className="text-[10.5px] capitalize"
                                                    >
                                                        {p.payment_status.replace(
                                                            '_',
                                                            ' ',
                                                        )}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </div>

            <Dialog open={termsOpen} onOpenChange={setTermsOpen}>
                <DialogContent className="glass-card max-w-xl border-slate-200/80">
                    <DialogHeader>
                        <DialogTitle>
                            Payment Terms by Insurance Class
                        </DialogTitle>
                        <DialogDescription>
                            Default warranty and cash-before-cover rules
                            configured for Malaysian classes.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="max-h-80 overflow-y-auto">
                        <Table caption="Payment terms by class">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Class</TableHead>
                                    <TableHead>Term Type</TableHead>
                                    <TableHead className="text-right">
                                        Days
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {paymentTerms.map((t) => (
                                    <TableRow key={t.id}>
                                        <TableCell className="font-medium">
                                            {t.insurance_class}
                                        </TableCell>
                                        <TableCell className="capitalize">
                                            {t.term_type.replaceAll('_', ' ')}
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums">
                                            {t.days} days
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
