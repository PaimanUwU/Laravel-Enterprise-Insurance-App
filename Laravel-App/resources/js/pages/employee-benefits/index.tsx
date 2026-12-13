import { Head } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatRM, formatShortDate } from '@/lib/formatters';

type EbProps = {
    schemes: {
        id: number;
        scheme_code: string;
        name: string;
        scheme_type: string;
        policy_number: string | null;
        period_start: string;
        period_end: string;
        annual_premium: string | number;
        status: string;
        members_count: number;
        client?: { id: number; code: string; name: string } | null;
        insurer?: { id: number; code: string; name: string } | null;
    }[];
    members: {
        id: number;
        employee_id_no: string | null;
        full_name: string;
        relationship: string;
        plan_category: string | null;
        status: string;
        scheme?: { scheme_code: string; name: string } | null;
    }[];
    movements: {
        id: number;
        movement_type: string;
        member_name: string;
        effective_date: string;
        status: string;
        awaiting_alfa_action: boolean;
    }[];
    ebClaims: {
        id: number;
        claim_no: string;
        claim_type: string;
        claimed_amount: string | number;
        approved_amount: string | number;
        paid_amount: string | number;
        status: string;
        awaiting_alfa_action: boolean;
        eb_scheme_id: number;
        member?: { full_name: string } | null;
    }[];
    ebRequests: {
        id: number;
        request_no: string;
        subject: string;
        priority: string;
        status: string;
        awaiting_alfa_action: boolean;
    }[];
};

export default function EmployeeBenefits({
    schemes,
    members,
    movements,
    ebClaims,
    ebRequests,
}: EbProps) {
    const [tab, setTab] = React.useState('overview');
    const [viewAs, setViewAs] = React.useState('all');

    const totalPremium = schemes.reduce(
        (sum, s) => sum + Number(s.annual_premium ?? 0),
        0,
    );
    const awaitingMovements = movements.filter((m) => m.awaiting_alfa_action);
    const awaitingClaims = ebClaims.filter((c) => c.awaiting_alfa_action);
    const awaitingRequests = ebRequests.filter((r) => r.awaiting_alfa_action);
    const totalAwaiting =
        awaitingMovements.length +
        awaitingClaims.length +
        awaitingRequests.length;
    const openClaims = ebClaims.filter((c) => c.status !== 'settled');
    const openClaimsAmount = openClaims.reduce(
        (sum, c) => sum + Number(c.claimed_amount ?? 0),
        0,
    );

    const today = new Date('2026-12-09T00:00:00');
    const renewals90 = schemes.filter((s) => {
        const end = new Date(s.period_end);
        const days = (end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
        return days <= 90;
    });

    return (
        <>
            <Head title="Employee Benefits" />

            <div className="space-y-3.5">
                <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                        <span className="text-xs font-medium text-slate-600">
                            View as
                        </span>
                        <Select value={viewAs} onValueChange={setViewAs}>
                            <SelectTrigger
                                size="sm"
                                className="h-8 w-44 bg-white/85 text-xs"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    All (Consultant view)
                                </SelectItem>
                                <SelectItem value="hr">
                                    Client HR portal preview
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <span className="text-xs text-slate-500">
                        {schemes.length} active EB schemes · {members.length}{' '}
                        lives covered
                    </span>
                </div>

                <Tabs
                    value={tab}
                    onValueChange={setTab}
                    variant="underline"
                    className="space-y-3.5"
                >
                    <TabsList className="px-1">
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="schemes">
                            Schemes ({schemes.length})
                        </TabsTrigger>
                        <TabsTrigger value="work-queue">
                            Work queue ({totalAwaiting})
                        </TabsTrigger>
                        <TabsTrigger value="renewals">
                            Renewals ({renewals90.length})
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-3.5">
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
                            <div className="glass-card rounded-2xl p-3.5">
                                <div className="text-[11px] font-medium text-slate-500">
                                    Active schemes
                                </div>
                                <div className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums">
                                    {schemes.length}
                                </div>
                                <div className="mt-1 text-[11px] text-slate-400">
                                    All in force
                                </div>
                            </div>

                            <div className="glass-card rounded-2xl p-3.5">
                                <div className="text-[11px] font-medium text-slate-500">
                                    Lives covered
                                </div>
                                <div className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums">
                                    {members.length}
                                </div>
                                <div className="mt-1 text-[11px] text-slate-400">
                                    Employees &amp; dependants
                                </div>
                            </div>

                            <div className="glass-card rounded-2xl p-3.5">
                                <div className="text-[11px] font-medium text-slate-500">
                                    Annual EB premium
                                </div>
                                <div className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums">
                                    {formatRM(totalPremium)}
                                </div>
                                <div className="mt-1 text-[11px] text-slate-400">
                                    Across active schemes
                                </div>
                            </div>

                            <div className="glass-card rounded-2xl p-3.5">
                                <div className="text-[11px] font-medium text-slate-500">
                                    Awaiting Alfa action
                                </div>
                                <div className="mt-1.5 text-xl font-bold text-[#c86d51] tabular-nums">
                                    {totalAwaiting}
                                </div>
                                <div className="mt-1 text-[11px] text-slate-400">
                                    {awaitingMovements.length} movements ·{' '}
                                    {awaitingClaims.length} claims ·{' '}
                                    {awaitingRequests.length} requests
                                </div>
                            </div>

                            <div className="glass-card rounded-2xl p-3.5">
                                <div className="text-[11px] font-medium text-slate-500">
                                    Open claims
                                </div>
                                <div className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums">
                                    {openClaims.length}
                                </div>
                                <div className="mt-1 text-[11px] text-slate-400">
                                    {formatRM(openClaimsAmount)} claimed
                                </div>
                            </div>

                            <div className="glass-card rounded-2xl p-3.5">
                                <div className="text-[11px] font-medium text-slate-500">
                                    Renewals ≤ 90 days
                                </div>
                                <div className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums">
                                    {renewals90.length}
                                </div>
                                <div className="mt-1 text-[11px] text-slate-400">
                                    {renewals90.length === 0
                                        ? 'None due'
                                        : 'Upcoming renewals'}
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-3.5 lg:grid-cols-2">
                            <div className="glass-card rounded-2xl p-4">
                                <div className="mb-3 flex items-center justify-between">
                                    <h3 className="text-sm font-semibold text-slate-900">
                                        Needs attention
                                    </h3>
                                    <span className="text-xs text-slate-400">
                                        {totalAwaiting} items
                                    </span>
                                </div>
                                {totalAwaiting === 0 ? (
                                    <div className="flex flex-col items-center justify-center gap-2 py-10 text-xs text-slate-500">
                                        <CheckCircle2 className="size-6 text-emerald-600" />
                                        All clear – nothing waiting.
                                    </div>
                                ) : (
                                    <div className="space-y-2 text-xs">
                                        {awaitingMovements.map((m) => (
                                            <div
                                                key={`m-${m.id}`}
                                                className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white/80 px-3 py-2"
                                            >
                                                <span>
                                                    Member {m.movement_type}:{' '}
                                                    <strong>
                                                        {m.member_name}
                                                    </strong>
                                                </span>
                                                <Badge variant="outline">
                                                    {formatShortDate(
                                                        m.effective_date,
                                                    )}
                                                </Badge>
                                            </div>
                                        ))}
                                        {awaitingRequests.map((r) => (
                                            <div
                                                key={`r-${r.id}`}
                                                className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white/80 px-3 py-2"
                                            >
                                                <span>
                                                    {r.request_no} ·{' '}
                                                    <strong>{r.subject}</strong>
                                                </span>
                                                <Badge
                                                    variant="outline"
                                                    className="capitalize"
                                                >
                                                    {r.priority}
                                                </Badge>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="glass-card rounded-2xl p-4">
                                <div className="mb-3 flex items-center justify-between">
                                    <h3 className="text-sm font-semibold text-slate-900">
                                        Loss ratio by scheme
                                    </h3>
                                    <span className="text-[11px] text-slate-400">
                                        Approved + paid claims ÷ annual premium
                                    </span>
                                </div>
                                {schemes.length === 0 ? (
                                    <div className="py-10 text-center text-xs text-slate-400">
                                        No schemes yet.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {schemes.map((s) => {
                                            const claimSum = ebClaims
                                                .filter(
                                                    (c) =>
                                                        c.eb_scheme_id === s.id,
                                                )
                                                .reduce(
                                                    (sum, c) =>
                                                        sum +
                                                        Number(
                                                            c.approved_amount ||
                                                                c.paid_amount ||
                                                                0,
                                                        ),
                                                    0,
                                                );
                                            const prem = Number(
                                                s.annual_premium || 1,
                                            );
                                            const ratio = Math.round(
                                                (claimSum / prem) * 100,
                                            );
                                            return (
                                                <div
                                                    key={s.id}
                                                    className="space-y-1 text-xs"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-medium text-slate-800">
                                                            {s.name}
                                                        </span>
                                                        <span className="font-semibold text-[#114b58] tabular-nums">
                                                            {ratio}%
                                                        </span>
                                                    </div>
                                                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                                                        <div
                                                            className="h-full rounded-full bg-[#114b58]"
                                                            style={{
                                                                width: `${Math.min(100, Math.max(4, ratio))}%`,
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="schemes">
                        <div className="glass-card rounded-2xl p-4">
                            <Table caption="Employee Benefits Schemes">
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Code</TableHead>
                                        <TableHead>Scheme Name</TableHead>
                                        <TableHead>Client</TableHead>
                                        <TableHead>Insurer</TableHead>
                                        <TableHead className="text-right">
                                            Lives
                                        </TableHead>
                                        <TableHead className="text-right">
                                            Annual Premium
                                        </TableHead>
                                        <TableHead>Period End</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {schemes.map((s) => (
                                        <TableRow key={s.id}>
                                            <TableCell className="font-mono text-xs font-semibold text-[#114b58]">
                                                {s.scheme_code}
                                            </TableCell>
                                            <TableCell className="font-medium text-slate-900">
                                                {s.name}
                                            </TableCell>
                                            <TableCell>
                                                {s.client?.code ?? '—'}
                                            </TableCell>
                                            <TableCell>
                                                {s.insurer?.code ?? '—'}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {s.members_count}
                                            </TableCell>
                                            <TableCell className="text-right font-semibold tabular-nums">
                                                {formatRM(s.annual_premium)}
                                            </TableCell>
                                            <TableCell>
                                                {formatShortDate(s.period_end)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </TabsContent>

                    <TabsContent value="work-queue">
                        <div className="glass-card rounded-2xl p-4">
                            <Table caption="EB Work Queue">
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Reference</TableHead>
                                        <TableHead>Item</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {awaitingClaims.map((c) => (
                                        <TableRow key={c.id}>
                                            <TableCell className="font-mono text-xs font-semibold text-[#114b58]">
                                                {c.claim_no}
                                            </TableCell>
                                            <TableCell>
                                                {c.member?.full_name ??
                                                    'Member'}{' '}
                                                · {formatRM(c.claimed_amount)}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="outline"
                                                    className="capitalize"
                                                >
                                                    {c.status}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {awaitingRequests.map((r) => (
                                        <TableRow key={`req-${r.id}`}>
                                            <TableCell className="font-mono text-xs font-semibold text-[#114b58]">
                                                {r.request_no}
                                            </TableCell>
                                            <TableCell>{r.subject}</TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="outline"
                                                    className="capitalize"
                                                >
                                                    {r.status}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </TabsContent>

                    <TabsContent value="renewals">
                        <div className="glass-card rounded-2xl p-4">
                            {renewals90.length === 0 ? (
                                <p className="py-8 text-center text-xs text-slate-400">
                                    No EB schemes due for renewal within 90
                                    days.
                                </p>
                            ) : (
                                <div className="space-y-2">
                                    {renewals90.map((s) => (
                                        <div
                                            key={s.id}
                                            className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white/80 px-3.5 py-2.5 text-xs"
                                        >
                                            <span className="font-semibold text-slate-900">
                                                {s.name} ({s.scheme_code})
                                            </span>
                                            <span className="text-slate-600">
                                                Ends{' '}
                                                {formatShortDate(s.period_end)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </>
    );
}
