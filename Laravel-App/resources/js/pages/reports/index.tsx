import { Head, router, usePage } from '@inertiajs/react';
import { Copy, Download, FileSpreadsheet } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { withClientQuery } from '@/lib/alfa-navigation';
import { downloadCsv, formatRM, formatShortDate } from '@/lib/formatters';

type ReportsProps = {
    windowDays: number;
    summary: {
        annualPremium: number;
        activeCount: number;
        lapsedCount: number;
        renewalsCount: number;
        renewalsPremium: number;
        highRisksCount: number;
        openClaimsCount: number;
        openClaimsAmount: number;
        outstandingPaymentsCount: number;
        recordedAsset: number;
        insuredAsset: number;
        insuredAssetPct: number;
        uninsuredAssetsCount: number;
    };
    renewalsInWindow: {
        id: number;
        policy_number: string;
        insurance_class: string;
        expiry_date: string;
        annual_premium: string | number;
        client?: { name: string } | null;
    }[];
    outstandingPayments: {
        id: number;
        policy_number: string;
        total_payable: string | number;
        paid_amount: string | number;
        payment_due_date: string | null;
        client?: { name: string } | null;
    }[];
    majorRisks: {
        id: number;
        risk_code: string;
        title: string;
        severity: string;
        risk_score: number;
    }[];
    openClaims: {
        id: number;
        claim_ref: string;
        description: string;
        claimed_amount: string | number;
        status: string;
    }[];
    premiumByClass: {
        class: string;
        count: number;
        premium: number;
    }[];
};

export default function ManagementReports({
    windowDays,
    summary,
    renewalsInWindow,
    outstandingPayments,
    majorRisks,
    openClaims,
    premiumByClass,
}: ReportsProps) {
    const { alfaContext } = usePage().props;
    const clientCode = alfaContext?.selectedClientCode ?? 'all';
    const [riskScope, setRiskScope] = React.useState('high_extreme');
    const [includeClosedClaims, setIncludeClosedClaims] = React.useState(false);

    const keyMessages = [
        `${summary.activeCount} insurance policies are in force with total annual premiums of ${formatRM(summary.annualPremium)}.`,
        summary.lapsedCount === 0
            ? 'No policies have lapsed.'
            : `${summary.lapsedCount} policies have lapsed.`,
        `${summary.renewalsCount} policies are due for renewal within ${windowDays} days, representing ${formatRM(summary.renewalsPremium)} in premium.`,
        `${summary.highRisksCount} open risks rated High or above.`,
        `${summary.openClaimsCount} claims are open with ${formatRM(summary.openClaimsAmount)} outstanding.`,
        summary.outstandingPaymentsCount === 0
            ? 'All current premiums have been paid.'
            : `${summary.outstandingPaymentsCount} policies have unpaid or part-paid premium balances.`,
        `${summary.insuredAssetPct}% of recorded asset value (${formatRM(summary.insuredAsset)} of ${formatRM(summary.recordedAsset)}) is insured within active policy limits; ${summary.uninsuredAssetsCount} assets have no insurance recorded.`,
    ];

    const handleCopySummary = () => {
        void navigator.clipboard?.writeText(keyMessages.join('\n'));
        toast.success('Executive summary copied to clipboard.');
    };

    const handleExportCsv = () => {
        downloadCsv(
            'executive_insurance_summary.csv',
            ['Insurance Class', 'Policy Count', 'Annual Premium (RM)'],
            premiumByClass.map((c) => [c.class, c.count, c.premium]),
        );
        toast.success('Report data exported to CSV.');
    };

    return (
        <>
            <Head title="Management Reports" />

            <div className="space-y-3.5">
                {/* Report Controls */}
                <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3">
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                        <div className="flex items-center gap-2">
                            <span className="text-slate-500">
                                Renewal window
                            </span>
                            <Select
                                value={String(windowDays)}
                                onValueChange={(v) =>
                                    router.visit(
                                        withClientQuery(
                                            `/reports?window=${v}`,
                                            clientCode,
                                        ),
                                    )
                                }
                            >
                                <SelectTrigger
                                    size="sm"
                                    className="h-8 w-28 bg-white/85 text-xs"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="30">30 days</SelectItem>
                                    <SelectItem value="60">60 days</SelectItem>
                                    <SelectItem value="90">90 days</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="text-slate-500">Risks</span>
                            <Select
                                value={riskScope}
                                onValueChange={setRiskScope}
                            >
                                <SelectTrigger
                                    size="sm"
                                    className="h-8 w-36 bg-white/85 text-xs"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="high_extreme">
                                        High &amp; Extreme
                                    </SelectItem>
                                    <SelectItem value="all">
                                        All severities
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <label className="flex cursor-pointer items-center gap-1.5 text-slate-600">
                            <Checkbox
                                checked={includeClosedClaims}
                                onCheckedChange={(v) =>
                                    setIncludeClosedClaims(Boolean(v))
                                }
                            />
                            <span>Include settled / rejected claims</span>
                        </label>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-8 bg-white/85 text-xs"
                            onClick={handleCopySummary}
                        >
                            <Copy className="size-3.5" />
                            Copy summary
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-8 bg-white/85 text-xs"
                            onClick={handleExportCsv}
                        >
                            <FileSpreadsheet className="size-3.5" />
                            Export CSV
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            className="h-8 bg-[#114b58] text-xs text-white hover:bg-[#0d3a44]"
                            onClick={() => window.print()}
                        >
                            <Download className="size-3.5" />
                            Download report
                        </Button>
                    </div>
                </div>

                {/* Report Body */}
                <div className="glass-card space-y-5 rounded-2xl p-5">
                    <div>
                        <h2 className="text-base font-bold text-slate-900">
                            Executive Risk &amp; Insurance Summary
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            {clientCode === 'all'
                                ? 'All clients (consultant portfolio view)'
                                : `Client ${clientCode}`}{' '}
                            · Prepared 09 Dec 2026 · ALFA RISK TECHNOLOGY
                        </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-slate-200/70 bg-white/80 p-3.5">
                            <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                Annual Premium
                            </div>
                            <div className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums">
                                {formatRM(summary.annualPremium)}
                            </div>
                        </div>
                        <div className="rounded-xl border border-slate-200/70 bg-white/80 p-3.5">
                            <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                Renewals ≤{windowDays}D
                            </div>
                            <div className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums">
                                {summary.renewalsCount}
                            </div>
                        </div>
                        <div className="rounded-xl border border-slate-200/70 bg-white/80 p-3.5">
                            <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                Outstanding Claims
                            </div>
                            <div className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums">
                                {formatRM(summary.openClaimsAmount)}
                            </div>
                        </div>
                        <div className="rounded-xl border border-slate-200/70 bg-white/80 p-3.5">
                            <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                Asset Value Insured
                            </div>
                            <div className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums">
                                {summary.insuredAssetPct}%
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                            Key Messages
                        </h3>
                        <ul className="list-disc space-y-1 pl-5 text-xs text-slate-700">
                            {keyMessages.map((msg) => (
                                <li key={msg}>{msg}</li>
                            ))}
                        </ul>
                    </div>

                    <div className="grid gap-4 border-t border-slate-200/70 pt-4 text-xs md:grid-cols-2">
                        <div>
                            <h3 className="mb-2 font-semibold tracking-wider text-slate-500 uppercase">
                                Policy Renewals – Next {windowDays} Days
                            </h3>
                            {renewalsInWindow.length === 0 ? (
                                <p className="text-slate-400">
                                    None in the selected range.
                                </p>
                            ) : (
                                <div className="space-y-1.5">
                                    {renewalsInWindow.map((p) => (
                                        <div
                                            key={p.id}
                                            className="flex items-center justify-between rounded-lg bg-white/80 px-3 py-1.5"
                                        >
                                            <span>
                                                <strong>
                                                    {p.policy_number}
                                                </strong>{' '}
                                                · {p.insurance_class}
                                            </span>
                                            <span className="text-slate-500">
                                                {formatShortDate(p.expiry_date)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div>
                            <h3 className="mb-2 font-semibold tracking-wider text-slate-500 uppercase">
                                Premium Payments Outstanding
                            </h3>
                            {outstandingPayments.length === 0 ? (
                                <p className="text-slate-400">
                                    None in the selected range.
                                </p>
                            ) : (
                                <div className="space-y-1.5">
                                    {outstandingPayments.map((p) => (
                                        <div
                                            key={p.id}
                                            className="flex items-center justify-between rounded-lg bg-white/80 px-3 py-1.5"
                                        >
                                            <span>
                                                <strong>
                                                    {p.policy_number}
                                                </strong>{' '}
                                                · {p.client?.name}
                                            </span>
                                            <span className="font-semibold text-[#c86d51]">
                                                {formatRM(
                                                    Number(p.total_payable) -
                                                        Number(p.paid_amount),
                                                )}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div>
                            <h3 className="mb-2 font-semibold tracking-wider text-slate-500 uppercase">
                                Major Risks
                            </h3>
                            {majorRisks.length === 0 ? (
                                <p className="text-slate-400">
                                    None in the selected range.
                                </p>
                            ) : (
                                <div className="space-y-1.5">
                                    {majorRisks.map((r) => (
                                        <div
                                            key={r.id}
                                            className="flex items-center justify-between rounded-lg bg-white/80 px-3 py-1.5"
                                        >
                                            <span>
                                                <strong>{r.risk_code}</strong> ·{' '}
                                                {r.title}
                                            </span>
                                            <span className="text-rose-600 capitalize">
                                                {r.severity} ({r.risk_score})
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div>
                            <h3 className="mb-2 font-semibold tracking-wider text-slate-500 uppercase">
                                Outstanding Claims
                            </h3>
                            {openClaims.length === 0 ? (
                                <p className="text-slate-400">
                                    None in the selected range.
                                </p>
                            ) : (
                                <div className="space-y-1.5">
                                    {openClaims.map((c) => (
                                        <div
                                            key={c.id}
                                            className="flex items-center justify-between rounded-lg bg-white/80 px-3 py-1.5"
                                        >
                                            <span className="truncate">
                                                <strong>{c.claim_ref}</strong> ·{' '}
                                                {c.description}
                                            </span>
                                            <span className="shrink-0 font-semibold">
                                                {formatRM(c.claimed_amount)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
