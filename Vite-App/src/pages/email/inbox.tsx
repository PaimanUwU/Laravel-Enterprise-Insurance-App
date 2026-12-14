import { Head, router } from '@inertiajs/react';
import { Paperclip, RefreshCw, Search, Sparkles } from 'lucide-react';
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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

type InboxMessage = {
    id: number;
    from_name: string | null;
    from_email: string;
    sender_category: string;
    subject: string;
    body_preview: string | null;
    is_read: boolean;
    is_claim_related: boolean;
    needs_review: boolean;
    attachments_count: number;
    ai_status: string;
    ai_summary: string | null;
    received_at: string;
    client?: { code: string; name: string } | null;
};

const FILTER_PILLS = [
    { key: 'all', label: 'All' },
    { key: 'unread', label: 'Unread' },
    { key: 'client', label: 'From clients' },
    { key: 'insurer', label: 'Insurers & others' },
    { key: 'needs_review', label: 'Needs review' },
    { key: 'claims', label: 'Claims' },
    { key: 'attachments', label: 'With attachments' },
];

export default function EmailInbox({ messages }: { messages: InboxMessage[] }) {
    const [search, setSearch] = React.useState('');
    const [pill, setPill] = React.useState('all');
    const [selectedMsg, setSelectedMsg] = React.useState<InboxMessage | null>(
        null,
    );

    const unreadCount = messages.filter((m) => !m.is_read).length;

    const filtered = React.useMemo(() => {
        const q = search.trim().toLowerCase();
        return messages.filter((m) => {
            if (pill === 'unread' && m.is_read) return false;
            if (pill === 'client' && m.sender_category !== 'client')
                return false;
            if (
                pill === 'insurer' &&
                !['insurer', 'unregistered'].includes(m.sender_category)
            )
                return false;
            if (pill === 'needs_review' && !m.needs_review) return false;
            if (pill === 'claims' && !m.is_claim_related) return false;
            if (pill === 'attachments' && m.attachments_count === 0)
                return false;
            if (!q) return true;
            return (
                (m.from_name ?? '').toLowerCase().includes(q) ||
                m.from_email.toLowerCase().includes(q) ||
                m.subject.toLowerCase().includes(q) ||
                (m.body_preview ?? '').toLowerCase().includes(q)
            );
        });
    }, [messages, search, pill]);

    const openMessage = (msg: InboxMessage) => {
        setSelectedMsg(msg);
        if (!msg.is_read) {
            router.patch(
                `/inbox/${msg.id}/toggle-read`,
                {},
                { preserveScroll: true },
            );
        }
    };

    return (
        <>
            <Head title="Email Inbox" />

            <div className="space-y-3.5">
                <div className="glass-card space-y-3 rounded-2xl p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-900">
                                Shared Email Inbox
                            </h2>
                            <p className="text-xs text-slate-500">
                                alfariskresources@gmail.com · synced every 15
                                minutes · {unreadCount} unread
                            </p>
                        </div>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-8 bg-white/85 text-xs"
                            onClick={() =>
                                toast.success('Inbox checked for new mail.')
                            }
                        >
                            <RefreshCw className="size-3.5" />
                            Refresh from Gmail
                        </Button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search sender, subject, text..."
                                className="h-8 bg-white/85 pl-8 text-xs"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-1">
                            {FILTER_PILLS.map((item) => (
                                <button
                                    key={item.key}
                                    type="button"
                                    onClick={() => setPill(item.key)}
                                    className={cn(
                                        'h-8 cursor-pointer rounded-lg border px-2.5 text-xs font-medium transition',
                                        pill === item.key
                                            ? 'border-[#114b58] bg-[#114b58] text-white'
                                            : 'border-slate-200/80 bg-white/80 text-slate-600 hover:bg-white',
                                    )}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-amber-200/70 bg-amber-50/75 px-3 py-2 text-xs text-amber-900">
                        <Sparkles className="size-3.5 shrink-0 text-[#c86d51]" />
                        <span>
                            AI email automation status can be configured under{' '}
                            <strong>Team &amp; access → AI assistant</strong>.
                        </span>
                    </div>

                    <Table caption="Email Inbox">
                        <TableHeader>
                            <TableRow>
                                <TableHead>From</TableHead>
                                <TableHead>Company</TableHead>
                                <TableHead>Subject</TableHead>
                                <TableHead>AI</TableHead>
                                <TableHead className="text-right">
                                    Received
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filtered.map((m) => (
                                <TableRow
                                    key={m.id}
                                    onClick={() => openMessage(m)}
                                    className="cursor-pointer"
                                >
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {!m.is_read && (
                                                <span className="size-2 shrink-0 rounded-full bg-[#114b58]" />
                                            )}
                                            <div>
                                                <div
                                                    className={cn(
                                                        'text-xs',
                                                        !m.is_read
                                                            ? 'font-semibold text-slate-900'
                                                            : 'font-medium text-slate-700',
                                                    )}
                                                >
                                                    {m.from_name ||
                                                        m.from_email}
                                                </div>
                                                <div className="text-[11px] text-slate-400">
                                                    {m.from_email}
                                                </div>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-xs text-slate-600">
                                        {m.client?.name ?? (
                                            <span className="text-slate-400">
                                                Not registered – open to assign
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell className="max-w-md">
                                        <div className="flex items-center gap-2">
                                            <span
                                                className={cn(
                                                    'truncate text-xs',
                                                    !m.is_read
                                                        ? 'font-semibold text-slate-900'
                                                        : 'text-slate-700',
                                                )}
                                            >
                                                {m.subject}
                                            </span>
                                            {m.attachments_count > 0 && (
                                                <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] text-slate-500">
                                                    <Paperclip className="size-3" />
                                                    {m.attachments_count}
                                                </span>
                                            )}
                                        </div>
                                        <div className="truncate text-[11px] text-slate-400">
                                            {m.body_preview}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant="outline"
                                            className="text-[10.5px] capitalize"
                                        >
                                            {m.ai_status.replaceAll('_', ' ')}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right text-xs whitespace-nowrap text-slate-500">
                                        {m.received_at?.slice(11, 16) || '—'}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </div>

            <Dialog
                open={Boolean(selectedMsg)}
                onOpenChange={(o) => !o && setSelectedMsg(null)}
            >
                <DialogContent className="glass-card max-w-lg border-slate-200/80">
                    <DialogHeader>
                        <DialogTitle className="text-sm">
                            {selectedMsg?.subject}
                        </DialogTitle>
                        <DialogDescription className="text-xs">
                            From {selectedMsg?.from_name} (
                            {selectedMsg?.from_email})
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 text-xs text-slate-700">
                        <p className="rounded-xl border border-slate-200/70 bg-white/80 p-3 leading-relaxed">
                            {selectedMsg?.body_preview}
                        </p>
                        {selectedMsg?.ai_summary && (
                            <div className="rounded-xl border border-[#114b58]/20 bg-[#114b58]/5 p-3">
                                <div className="mb-1 font-semibold text-[#114b58]">
                                    AI Summary
                                </div>
                                <p>{selectedMsg.ai_summary}</p>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
