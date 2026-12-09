import { Head, useForm, usePage } from '@inertiajs/react';
import { FileSpreadsheet, Search } from 'lucide-react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { downloadCsv, formatShortDate } from '@/lib/formatters';
import { cn } from '@/lib/utils';

type AddressRow = {
    id: number;
    email_or_domain: string;
    match_type: string;
    note: string | null;
    created_at: string;
    client?: { id: number; code: string; name: string } | null;
};

type UnknownSenderRow = {
    id: number;
    from_name: string | null;
    from_email: string;
    subject: string;
    received_at: string;
};

export default function ClientEmailAddresses({
    addresses,
    unknownSenders,
}: {
    addresses: AddressRow[];
    unknownSenders: UnknownSenderRow[];
}) {
    const { alfaContext } = usePage().props;
    const clients = alfaContext?.clients ?? [];

    const [tab, setTab] = React.useState('registered');
    const [selectedClientId, setSelectedClientId] =
        React.useState<string>('all');
    const [clientSearch, setClientSearch] = React.useState('');
    const [search, setSearch] = React.useState('');

    const form = useForm({
        client_id: clients[0]?.id ? String(clients[0].id) : '',
        email_or_domain: '',
        note: '',
    });

    const addressCount = addresses.filter(
        (a) => a.match_type === 'address',
    ).length;
    const domainCount = addresses.filter(
        (a) => a.match_type === 'domain',
    ).length;
    const coveredClientsCount = new Set(
        addresses.map((a) => a.client?.id).filter(Boolean),
    ).size;

    const filteredAddresses = React.useMemo(() => {
        const q = search.trim().toLowerCase();
        return addresses.filter((a) => {
            if (
                selectedClientId !== 'all' &&
                String(a.client?.id) !== selectedClientId
            )
                return false;
            if (!q) return true;
            return (
                a.email_or_domain.toLowerCase().includes(q) ||
                (a.client?.name ?? '').toLowerCase().includes(q) ||
                (a.note ?? '').toLowerCase().includes(q)
            );
        });
    }, [addresses, selectedClientId, search]);

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/client-email-addresses', {
            onSuccess: () => form.reset('email_or_domain', 'note'),
        });
    };

    return (
        <>
            <Head title="Client Email Addresses" />

            <div className="space-y-3.5">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    <div className="glass-card rounded-2xl p-3.5">
                        <div className="text-[11px] font-semibold text-slate-500 uppercase">
                            Registered
                        </div>
                        <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                            {addresses.length}
                        </div>
                    </div>
                    <div className="glass-card rounded-2xl p-3.5">
                        <div className="text-[11px] font-semibold text-slate-500 uppercase">
                            Addresses
                        </div>
                        <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                            {addressCount}
                        </div>
                    </div>
                    <div className="glass-card rounded-2xl p-3.5">
                        <div className="text-[11px] font-semibold text-slate-500 uppercase">
                            Whole Domains
                        </div>
                        <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                            {domainCount}
                        </div>
                    </div>
                    <div className="glass-card rounded-2xl p-3.5">
                        <div className="text-[11px] font-semibold text-slate-500 uppercase">
                            Clients Covered
                        </div>
                        <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                            {coveredClientsCount}{' '}
                            <span className="text-sm font-normal text-slate-400">
                                / {clients.length}
                            </span>
                        </div>
                    </div>
                    <div className="glass-card rounded-2xl p-3.5">
                        <div className="text-[11px] font-semibold text-slate-500 uppercase">
                            Unknown Senders
                        </div>
                        <div className="mt-1.5 text-2xl font-bold text-[#c86d51] tabular-nums">
                            {unknownSenders.length}
                        </div>
                    </div>
                </div>

                <Tabs
                    value={tab}
                    onValueChange={setTab}
                    className="space-y-3.5"
                >
                    <TabsList>
                        <TabsTrigger value="registered">
                            Registered addresses
                        </TabsTrigger>
                        <TabsTrigger value="unknown">
                            Unknown senders ({unknownSenders.length})
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="registered">
                        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-start">
                            {/* Left Clients Panel */}
                            <aside className="glass-card w-full shrink-0 space-y-2.5 rounded-2xl p-3.5 lg:w-64">
                                <div className="text-xs font-semibold text-slate-900">
                                    Clients
                                </div>
                                <Input
                                    value={clientSearch}
                                    onChange={(e) =>
                                        setClientSearch(e.target.value)
                                    }
                                    placeholder="Find a client..."
                                    className="h-8 bg-white/85 text-xs"
                                />
                                <div className="space-y-1">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSelectedClientId('all')
                                        }
                                        className={cn(
                                            'flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium transition',
                                            selectedClientId === 'all'
                                                ? 'bg-[#114b58] text-white'
                                                : 'text-slate-700 hover:bg-slate-100',
                                        )}
                                    >
                                        <span>All clients</span>
                                        <span>{addresses.length}</span>
                                    </button>
                                    {clients
                                        .filter((c) =>
                                            c.name
                                                .toLowerCase()
                                                .includes(
                                                    clientSearch.toLowerCase(),
                                                ),
                                        )
                                        .map((c) => (
                                            <button
                                                key={c.id}
                                                type="button"
                                                onClick={() =>
                                                    setSelectedClientId(
                                                        String(c.id),
                                                    )
                                                }
                                                className={cn(
                                                    'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition',
                                                    selectedClientId ===
                                                        String(c.id)
                                                        ? 'bg-[#114b58] text-white'
                                                        : 'text-slate-700 hover:bg-slate-100',
                                                )}
                                            >
                                                <span className="truncate">
                                                    <strong>{c.code}</strong> ·{' '}
                                                    {c.name}
                                                </span>
                                            </button>
                                        ))}
                                </div>
                            </aside>

                            {/* Right Register Form & Table */}
                            <div className="min-w-0 flex-1 space-y-3.5">
                                <form
                                    onSubmit={handleRegister}
                                    className="glass-card space-y-2.5 rounded-2xl p-4"
                                >
                                    <div className="text-xs font-semibold text-slate-900">
                                        Register an address
                                    </div>
                                    <p className="text-[11.5px] text-slate-500">
                                        A full address (name@company.com) or a
                                        whole domain (@company.com) for an
                                        existing client.
                                    </p>
                                    <div className="grid gap-2 sm:grid-cols-12">
                                        <Input
                                            required
                                            value={form.data.email_or_domain}
                                            onChange={(e) =>
                                                form.setData(
                                                    'email_or_domain',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="name@company.com or @company.com"
                                            className="h-8 bg-white/85 text-xs sm:col-span-5"
                                        />
                                        <Select
                                            value={form.data.client_id}
                                            onValueChange={(v) =>
                                                form.setData('client_id', v)
                                            }
                                        >
                                            <SelectTrigger
                                                size="sm"
                                                className="h-8 w-full bg-white/85 text-xs sm:col-span-3"
                                            >
                                                <SelectValue placeholder="Client" />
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
                                        <Input
                                            value={form.data.note}
                                            onChange={(e) =>
                                                form.setData(
                                                    'note',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Note (optional), e.g. Finance"
                                            className="h-8 bg-white/85 text-xs sm:col-span-3"
                                        />
                                        <Button
                                            type="submit"
                                            size="sm"
                                            disabled={form.processing}
                                            className="h-8 bg-[#114b58] text-xs text-white hover:bg-[#0d3a44] sm:col-span-1"
                                        >
                                            Add
                                        </Button>
                                    </div>
                                </form>

                                <div className="glass-card rounded-2xl p-4">
                                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                                            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
                                            <Input
                                                value={search}
                                                onChange={(e) =>
                                                    setSearch(e.target.value)
                                                }
                                                placeholder="Search address, client or note..."
                                                className="h-8 bg-white/85 pl-8 text-xs"
                                            />
                                        </div>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            className="h-8 bg-white/85 text-xs"
                                            onClick={() => {
                                                downloadCsv(
                                                    'client_email_addresses.csv',
                                                    [
                                                        'Address/Domain',
                                                        'Type',
                                                        'Client',
                                                        'Note',
                                                    ],
                                                    filteredAddresses.map(
                                                        (a) => [
                                                            a.email_or_domain,
                                                            a.match_type,
                                                            a.client?.name ??
                                                                '',
                                                            a.note ?? '',
                                                        ],
                                                    ),
                                                );
                                                toast.success(
                                                    'Addresses exported.',
                                                );
                                            }}
                                        >
                                            <FileSpreadsheet className="size-3.5" />
                                            Export CSV
                                        </Button>
                                    </div>

                                    <Table caption="Registered client email addresses">
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>
                                                    Email Address / Domain
                                                </TableHead>
                                                <TableHead>Client</TableHead>
                                                <TableHead>Note</TableHead>
                                                <TableHead>Added</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredAddresses.map((a) => (
                                                <TableRow key={a.id}>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-medium text-slate-900">
                                                                {
                                                                    a.email_or_domain
                                                                }
                                                            </span>
                                                            <Badge
                                                                variant="secondary"
                                                                className="text-[10px] uppercase"
                                                            >
                                                                {a.match_type}
                                                            </Badge>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-xs">
                                                        <span className="font-semibold text-[#114b58]">
                                                            {a.client?.code}
                                                        </span>{' '}
                                                        {a.client?.name}
                                                    </TableCell>
                                                    <TableCell className="text-xs text-slate-500">
                                                        {a.note || '—'}
                                                    </TableCell>
                                                    <TableCell className="text-xs text-slate-500">
                                                        {formatShortDate(
                                                            a.created_at,
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="unknown">
                        <div className="glass-card rounded-2xl p-4">
                            <Table caption="Unknown senders">
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Sender</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead>Latest Subject</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {unknownSenders.map((u) => (
                                        <TableRow key={u.id}>
                                            <TableCell className="font-medium">
                                                {u.from_name || 'Unknown'}
                                            </TableCell>
                                            <TableCell className="text-xs text-slate-600">
                                                {u.from_email}
                                            </TableCell>
                                            <TableCell className="text-xs text-slate-600">
                                                {u.subject}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </>
    );
}
