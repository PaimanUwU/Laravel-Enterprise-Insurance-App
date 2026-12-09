import { Head, useForm, usePage } from '@inertiajs/react';
import { AlertTriangle, Plus, Search, ShieldCheck } from 'lucide-react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatShortDate } from '@/lib/formatters';

type PdpaProps = {
    consents: {
        id: number;
        subject_name: string;
        subject_email: string | null;
        consent_type: string;
        legal_basis: string;
        purpose: string;
        status: string;
        consented_at: string;
        retention_until: string;
        client?: { id: number; code: string; name: string } | null;
    }[];
    accessLogs: {
        id: number;
        user_email: string | null;
        action_type: string;
        resource_type: string | null;
        description: string | null;
        created_at: string;
        client?: { code: string; name: string } | null;
    }[];
    erasureRequests: {
        id: number;
        subject_name: string;
        subject_identifier: string;
        reason: string;
        records_affected_count: number;
        status: string;
        client?: { code: string; name: string } | null;
    }[];
    retentionRecords: {
        id: number;
        subject_name: string;
        consent_type: string;
        retention_until: string;
        client?: { name: string } | null;
    }[];
};

export default function PdpaCentre({
    consents,
    accessLogs,
    erasureRequests,
    retentionRecords,
}: PdpaProps) {
    const { alfaContext } = usePage().props;
    const clients = alfaContext?.clients ?? [];
    const [tab, setTab] = React.useState('consents');
    const [searchErase, setSearchErase] = React.useState('');
    const [recordOpen, setRecordOpen] = React.useState(false);

    const form = useForm({
        client_id: clients[0]?.id ? String(clients[0].id) : '',
        subject_name: '',
        subject_email: '',
        consent_type: 'policy_administration',
        legal_basis: 'contract_performance',
        purpose: 'Insurance brokerage administration and claims handling.',
    });

    const missingConsentClients = clients.filter(
        (c) =>
            !consents.some(
                (con) => con.client?.id === c.id && con.status === 'active',
            ),
    );

    const submitConsent = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/pdpa/consents', {
            onSuccess: () => {
                setRecordOpen(false);
                form.reset('subject_name', 'subject_email');
            },
        });
    };

    return (
        <>
            <Head title="PDPA Centre" />

            <div className="space-y-3.5">
                <div className="glass-card flex items-start gap-2.5 rounded-2xl p-3.5 text-xs text-slate-600">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#114b58]" />
                    <p className="leading-relaxed">
                        <strong>
                            Personal data protection in this system:
                        </strong>{' '}
                        NRIC / IC numbers are <strong>encrypted</strong> at rest
                        and shown in full only to authorized staff; staff only
                        see what their role allows and client HR users only
                        their own company; every sign-in, file opened, export,
                        email and erasure is written to the{' '}
                        <strong>access log</strong>; records past the retention
                        period (7 years) are listed for review.
                    </p>
                </div>

                <Tabs
                    value={tab}
                    onValueChange={setTab}
                    variant="underline"
                    className="space-y-3.5"
                >
                    <TabsList className="px-1">
                        <TabsTrigger value="consents">
                            Consent records
                        </TabsTrigger>
                        <TabsTrigger value="retention">
                            Retention review
                        </TabsTrigger>
                        <TabsTrigger value="erase">
                            Find &amp; erase
                        </TabsTrigger>
                        <TabsTrigger value="access">Access log</TabsTrigger>
                    </TabsList>

                    <TabsContent value="consents" className="space-y-3.5">
                        {missingConsentClients.length > 0 && (
                            <div className="flex items-center gap-2 rounded-xl border border-amber-200/80 bg-amber-50/80 px-3.5 py-2 text-xs text-amber-900">
                                <AlertTriangle className="size-3.5 shrink-0 text-amber-700" />
                                <span>
                                    No active consent record for:{' '}
                                    <strong>
                                        {missingConsentClients
                                            .map((c) => c.name)
                                            .join(', ')}
                                    </strong>
                                    .
                                </span>
                            </div>
                        )}

                        <div className="glass-card rounded-2xl p-4">
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <h2 className="text-sm font-semibold text-slate-900">
                                        Consent records
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        What each client agreed to, on what
                                        legal basis, and when. Withdrawn
                                        consents are kept for the record.
                                    </p>
                                </div>
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => setRecordOpen(true)}
                                    className="h-8 bg-[#114b58] text-xs text-white hover:bg-[#0d3a44]"
                                >
                                    <Plus className="size-3.5" />
                                    Record consent
                                </Button>
                            </div>

                            {consents.length === 0 ? (
                                <p className="py-10 text-center text-xs text-slate-400">
                                    No consent records yet.
                                </p>
                            ) : (
                                <Table caption="PDPA Consent Records">
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Client</TableHead>
                                            <TableHead>Subject</TableHead>
                                            <TableHead>Legal Basis</TableHead>
                                            <TableHead>Consented</TableHead>
                                            <TableHead>
                                                Retention Until
                                            </TableHead>
                                            <TableHead>Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {consents.map((c) => (
                                            <TableRow key={c.id}>
                                                <TableCell className="font-semibold text-[#114b58]">
                                                    {c.client?.code ?? '—'}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-medium text-slate-900">
                                                        {c.subject_name}
                                                    </div>
                                                    <div className="text-[11px] text-slate-500">
                                                        {c.subject_email}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-xs text-slate-600 capitalize">
                                                    {c.legal_basis.replaceAll(
                                                        '_',
                                                        ' ',
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-xs text-slate-600">
                                                    {formatShortDate(
                                                        c.consented_at,
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-xs text-slate-600">
                                                    {formatShortDate(
                                                        c.retention_until,
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant="outline"
                                                        className="border-emerald-200 bg-emerald-50 text-[10.5px] text-emerald-700 capitalize"
                                                    >
                                                        {c.status}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </div>
                    </TabsContent>

                    <TabsContent value="retention">
                        <div className="glass-card rounded-2xl p-4">
                            <h2 className="mb-2 text-sm font-semibold text-slate-900">
                                7-Year Retention Review
                            </h2>
                            {retentionRecords.length === 0 ? (
                                <p className="py-8 text-center text-xs text-slate-400">
                                    No records approaching or past the 7-year
                                    retention deadline.
                                </p>
                            ) : (
                                <div className="space-y-2 text-xs">
                                    {retentionRecords.map((r) => (
                                        <div
                                            key={r.id}
                                            className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white/80 px-3 py-2"
                                        >
                                            <span>
                                                <strong>
                                                    {r.subject_name}
                                                </strong>{' '}
                                                · {r.client?.name}
                                            </span>
                                            <span>
                                                Until{' '}
                                                {formatShortDate(
                                                    r.retention_until,
                                                )}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </TabsContent>

                    <TabsContent value="erase">
                        <div className="glass-card space-y-3 rounded-2xl p-4">
                            <div className="relative max-w-sm">
                                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
                                <Input
                                    value={searchErase}
                                    onChange={(e) =>
                                        setSearchErase(e.target.value)
                                    }
                                    placeholder="Search erasure requests by subject or ID..."
                                    className="h-8 bg-white/85 pl-8 text-xs"
                                />
                            </div>
                            <Table caption="Erasure requests">
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Subject</TableHead>
                                        <TableHead>Identifier</TableHead>
                                        <TableHead>Reason</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {erasureRequests
                                        .filter((e) =>
                                            e.subject_name
                                                .toLowerCase()
                                                .includes(
                                                    searchErase.toLowerCase(),
                                                ),
                                        )
                                        .map((e) => (
                                            <TableRow key={e.id}>
                                                <TableCell className="font-medium">
                                                    {e.subject_name}
                                                </TableCell>
                                                <TableCell className="font-mono text-xs">
                                                    {e.subject_identifier}
                                                </TableCell>
                                                <TableCell className="text-xs text-slate-600">
                                                    {e.reason}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant="outline"
                                                        className="capitalize"
                                                    >
                                                        {e.status.replaceAll(
                                                            '_',
                                                            ' ',
                                                        )}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                </TableBody>
                            </Table>
                        </div>
                    </TabsContent>

                    <TabsContent value="access">
                        <div className="glass-card rounded-2xl p-4">
                            <Table caption="PDPA Access Log">
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>User</TableHead>
                                        <TableHead>Action</TableHead>
                                        <TableHead>Client</TableHead>
                                        <TableHead>Details</TableHead>
                                        <TableHead>Timestamp</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {accessLogs.map((l) => (
                                        <TableRow key={l.id}>
                                            <TableCell className="text-xs font-medium">
                                                {l.user_email || 'System'}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant="outline"
                                                    className="text-[10.5px]"
                                                >
                                                    {l.action_type}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-xs">
                                                {l.client?.code ?? '—'}
                                            </TableCell>
                                            <TableCell className="text-xs text-slate-600">
                                                {l.description || '—'}
                                            </TableCell>
                                            <TableCell className="font-mono text-[11px] text-slate-500">
                                                {l.created_at
                                                    ?.slice(0, 16)
                                                    .replace('T', ' ')}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            <Dialog open={recordOpen} onOpenChange={setRecordOpen}>
                <DialogContent className="glass-card max-w-md border-slate-200/80">
                    <DialogHeader>
                        <DialogTitle>Record PDPA Consent</DialogTitle>
                        <DialogDescription>
                            Log explicit consent and legal basis under Malaysia
                            PDPA 2010.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitConsent} className="space-y-3">
                        <div className="space-y-1">
                            <Label className="text-xs">Client</Label>
                            <Select
                                value={form.data.client_id}
                                onValueChange={(v) =>
                                    form.setData('client_id', v)
                                }
                            >
                                <SelectTrigger
                                    size="sm"
                                    className="h-8 w-full text-xs"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {clients.map((c) => (
                                        <SelectItem
                                            key={c.id}
                                            value={String(c.id)}
                                        >
                                            {c.code} · {c.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1">
                            <Label className="text-xs">Subject name</Label>
                            <Input
                                required
                                value={form.data.subject_name}
                                onChange={(e) =>
                                    form.setData('subject_name', e.target.value)
                                }
                                className="h-8 text-xs"
                            />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-xs">Subject email</Label>
                            <Input
                                type="email"
                                value={form.data.subject_email}
                                onChange={(e) =>
                                    form.setData(
                                        'subject_email',
                                        e.target.value,
                                    )
                                }
                                className="h-8 text-xs"
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setRecordOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                size="sm"
                                disabled={form.processing}
                                className="bg-[#114b58] text-white hover:bg-[#0d3a44]"
                            >
                                Save consent
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
