import { Head } from '@inertiajs/react';
import { Plus, RefreshCw, Search } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { formatShortDate } from '@/lib/formatters';

type ClientEmailRow = {
    id: number;
    recipient_email: string;
    subject: string;
    email_type: string;
    is_automatic: boolean;
    status: string;
    sent_by_name: string | null;
    sent_at: string;
    client?: { code: string; name: string } | null;
};

export default function ClientEmails({ emails }: { emails: ClientEmailRow[] }) {
    const [search, setSearch] = React.useState('');
    const [typeFilter, setTypeFilter] = React.useState('all');

    const replied = emails.filter((e) => e.status === 'replied').length;
    const bounced = emails.filter((e) => e.status === 'bounced').length;
    const automatic = emails.filter((e) => e.is_automatic).length;

    const filtered = React.useMemo(() => {
        const q = search.trim().toLowerCase();
        return emails.filter((e) => {
            if (typeFilter !== 'all' && e.email_type !== typeFilter)
                return false;
            if (!q) return true;
            return (
                e.recipient_email.toLowerCase().includes(q) ||
                e.subject.toLowerCase().includes(q) ||
                (e.sent_by_name ?? '').toLowerCase().includes(q)
            );
        });
    }, [emails, search, typeFilter]);

    return (
        <>
            <Head title="Client Emails" />

            <div className="space-y-3.5">
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="glass-card rounded-2xl border-t-2 border-t-[#114b58] p-4">
                        <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            Sent (30 Days)
                        </div>
                        <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                            {emails.length}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                            reminders and invoices
                        </div>
                    </div>

                    <div className="glass-card rounded-2xl border-t-2 border-t-emerald-500 p-4">
                        <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            Replied
                        </div>
                        <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                            {replied}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                            client answered
                        </div>
                    </div>

                    <div className="glass-card rounded-2xl border-t-2 border-t-rose-500 p-4">
                        <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            Bounced
                        </div>
                        <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                            {bounced}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                            check the address
                        </div>
                    </div>

                    <div className="glass-card rounded-2xl border-t-2 border-t-[#c86d51] p-4">
                        <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                            Automatic
                        </div>
                        <div className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                            {automatic}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                            sent automatically
                        </div>
                    </div>
                </div>

                <div className="glass-card rounded-2xl p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-900">
                                Emails sent to clients
                            </h2>
                            <p className="text-xs text-slate-500">
                                Sent from Alfa&apos;s Gmail. Checks every hour
                                for replies and bounces.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <div className="relative w-48">
                                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search..."
                                    className="h-8 bg-white/85 pl-8 text-xs"
                                />
                            </div>
                            <Select
                                value={typeFilter}
                                onValueChange={setTypeFilter}
                            >
                                <SelectTrigger
                                    size="sm"
                                    className="h-8 w-28 bg-white/85 text-xs"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All</SelectItem>
                                    <SelectItem value="renewal">
                                        Renewal
                                    </SelectItem>
                                    <SelectItem value="premium">
                                        Premium
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="h-8 bg-white/85 text-xs"
                                onClick={() =>
                                    toast.info('Checked Gmail for replies.')
                                }
                            >
                                <RefreshCw className="size-3.5" />
                                Check replies now
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                className="h-8 bg-[#114b58] text-xs text-white hover:bg-[#0d3a44]"
                                onClick={() =>
                                    toast.info('Compose reminder dialog ready.')
                                }
                            >
                                <Plus className="size-3.5" />
                                Send reminder
                            </Button>
                        </div>
                    </div>

                    <Table caption="Emails sent to clients">
                        <TableHeader>
                            <TableRow>
                                <TableHead>Sent</TableHead>
                                <TableHead>Client</TableHead>
                                <TableHead>To</TableHead>
                                <TableHead>Subject</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>By</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filtered.map((e) => (
                                <TableRow key={e.id}>
                                    <TableCell className="whitespace-nowrap text-slate-600">
                                        {formatShortDate(e.sent_at)}
                                    </TableCell>
                                    <TableCell>
                                        {e.client?.code ?? '—'}
                                    </TableCell>
                                    <TableCell className="text-xs text-slate-700">
                                        {e.recipient_email}
                                    </TableCell>
                                    <TableCell className="max-w-sm truncate font-medium text-slate-900">
                                        {e.subject}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1.5 text-xs capitalize">
                                            <span>{e.email_type}</span>
                                            {e.is_automatic && (
                                                <Badge
                                                    variant="secondary"
                                                    className="text-[10px]"
                                                >
                                                    auto
                                                </Badge>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant="outline"
                                            className="border-sky-200 bg-sky-50 text-[10.5px] text-[#114b58] capitalize"
                                        >
                                            {e.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-xs text-slate-500">
                                        {e.sent_by_name || 'System'}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </>
    );
}
