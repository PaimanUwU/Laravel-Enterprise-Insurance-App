import { Head, router, useForm } from '@inertiajs/react';
import {
    Copy,
    FileSpreadsheet,
    Info,
    Pencil,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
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
import { downloadCsv, formatRM } from '@/lib/formatters';

type ClientRow = {
    id: number;
    code: string;
    name: string;
    client_type: string;
    status: string;
    person_in_charge: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    account_manager?: { id: number; name: string } | null;
    active_policies_count: number;
    total_premium: number | null;
    open_claims_count: number;
    open_risks_count: number;
};

export default function ClientDirectory({ clients }: { clients: ClientRow[] }) {
    const [search, setSearch] = React.useState('');
    const [typeFilter, setTypeFilter] = React.useState('all');
    const [addOpen, setAddOpen] = React.useState(false);

    const form = useForm({
        code: '',
        name: '',
        client_type: 'corporate',
        status: 'new_client',
        person_in_charge: '',
        phone: '',
        email: '',
        address: '',
    });

    const filteredClients = React.useMemo(() => {
        const q = search.trim().toLowerCase();
        return clients.filter((c) => {
            if (typeFilter !== 'all' && c.client_type !== typeFilter) {
                return false;
            }
            if (!q) return true;
            return (
                c.name.toLowerCase().includes(q) ||
                c.code.toLowerCase().includes(q) ||
                (c.person_in_charge ?? '').toLowerCase().includes(q) ||
                (c.email ?? '').toLowerCase().includes(q)
            );
        });
    }, [clients, search, typeFilter]);

    const handleCopyContact = (client: ClientRow) => {
        const text = `${client.name} (${client.code})\nPIC: ${client.person_in_charge ?? '-'}\nPhone: ${client.phone ?? '-'}\nEmail: ${client.email ?? '-'}`;
        void navigator.clipboard?.writeText(text);
        toast.success(`Copied contact details for ${client.code}.`);
    };

    const handleExportSoc = (client: ClientRow) => {
        downloadCsv(
            `SOC_${client.code}.csv`,
            [
                'Client Code',
                'Client Name',
                'Active Policies',
                'Annual Premium (RM)',
                'Open Claims',
                'Open Risks',
            ],
            [
                [
                    client.code,
                    client.name,
                    client.active_policies_count,
                    client.total_premium ?? 0,
                    client.open_claims_count,
                    client.open_risks_count,
                ],
            ],
        );
        toast.success(`Summary of Cover exported for ${client.code}.`);
    };

    const submitNewClient = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/clients', {
            onSuccess: () => {
                setAddOpen(false);
                form.reset();
            },
        });
    };

    return (
        <>
            <Head title="Client Directory" />

            <div className="space-y-3.5">
                {/* Filter & Primary Action Bar */}
                <div className="glass-card flex flex-wrap items-center justify-between gap-2.5 rounded-2xl p-3">
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                        <div className="relative min-w-[240px] flex-1 sm:max-w-xs">
                            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search client, person in charge, code..."
                                className="h-8 bg-white/85 pl-8 text-xs"
                            />
                        </div>
                        <Select
                            value={typeFilter}
                            onValueChange={setTypeFilter}
                        >
                            <SelectTrigger
                                size="sm"
                                className="h-8 w-40 bg-white/85 text-xs"
                            >
                                <SelectValue placeholder="All client types" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    All client types
                                </SelectItem>
                                <SelectItem value="corporate">
                                    Corporate
                                </SelectItem>
                                <SelectItem value="sme">SME</SelectItem>
                                <SelectItem value="individual">
                                    Individual
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <Button
                        type="button"
                        size="sm"
                        onClick={() => setAddOpen(true)}
                        className="h-8 bg-[#114b58] text-white hover:bg-[#0d3a44]"
                    >
                        <Plus className="size-3.5" />
                        Add client
                    </Button>
                </div>

                {/* Notice Banner */}
                <div className="flex items-center gap-2 rounded-xl border border-amber-200/80 bg-amber-50/75 px-3.5 py-2 text-xs text-amber-900">
                    <Info className="size-3.5 shrink-0 text-amber-700" />
                    <span>
                        Shared team directory — client profiles sync across
                        Policy Register, Risk Register, Asset Management, and
                        Claims.
                    </span>
                </div>

                {/* Client Cards Grid */}
                <div className="grid gap-3.5 lg:grid-cols-2">
                    {filteredClients.map((client) => (
                        <div
                            key={client.id}
                            className="glass-card flex flex-col justify-between gap-3.5 rounded-2xl p-4"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                        {client.name}
                                    </h3>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        Code{' '}
                                        <span className="font-mono font-medium text-slate-700">
                                            {client.code}
                                        </span>
                                    </p>
                                </div>

                                <div className="flex shrink-0 items-center gap-1.5">
                                    <Badge
                                        variant="outline"
                                        className="border-emerald-200 bg-emerald-50 text-[10.5px] font-medium text-emerald-700"
                                    >
                                        {client.status === 'new_client'
                                            ? 'New client'
                                            : 'Existing client'}
                                    </Badge>
                                    <Badge
                                        variant="outline"
                                        className="border-sky-200 bg-sky-50 text-[10.5px] font-medium text-[#114b58] capitalize"
                                    >
                                        {client.client_type}
                                    </Badge>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                                <div>
                                    <div className="text-[11px] text-slate-400">
                                        Person in charge
                                    </div>
                                    <div className="font-medium text-slate-800">
                                        {client.person_in_charge || '—'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[11px] text-slate-400">
                                        Alfa account manager
                                    </div>
                                    <div className="font-medium text-slate-800">
                                        {client.account_manager?.name ||
                                            'Unassigned'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[11px] text-slate-400">
                                        Phone
                                    </div>
                                    <div className="font-medium text-slate-800">
                                        {client.phone || '—'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[11px] text-slate-400">
                                        Email
                                    </div>
                                    <div className="truncate font-medium text-slate-800">
                                        {client.email || '—'}
                                    </div>
                                </div>
                                <div className="col-span-2">
                                    <div className="text-[11px] text-slate-400">
                                        Company address
                                    </div>
                                    <div className="truncate text-slate-700">
                                        {client.address || '—'}
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="rounded-full bg-slate-100/90 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                                    {client.active_policies_count} active
                                    policies
                                </span>
                                <span className="rounded-full bg-slate-100/90 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                                    {formatRM(client.total_premium ?? 0)}{' '}
                                    premium
                                </span>
                                <span className="rounded-full bg-slate-100/90 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                                    {client.open_claims_count} open claims
                                </span>
                                <span className="rounded-full bg-slate-100/90 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                                    {client.open_risks_count} open risks
                                </span>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/60 pt-3">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={() =>
                                            router.visit(
                                                `/dashboard?client=${encodeURIComponent(client.code)}`,
                                            )
                                        }
                                        className="h-8 bg-[#114b58] text-xs text-white hover:bg-[#0d3a44]"
                                    >
                                        Open client dashboard
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="h-8 bg-white/85 text-xs"
                                        onClick={() =>
                                            handleCopyContact(client)
                                        }
                                    >
                                        <Copy className="size-3" />
                                        Copy contact
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="h-8 bg-white/85 text-xs"
                                        onClick={() => handleExportSoc(client)}
                                    >
                                        <FileSpreadsheet className="size-3" />
                                        Export SOC
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="h-8 bg-white/85 text-xs"
                                        onClick={() =>
                                            toast.info(
                                                `Edit dialog for ${client.code} ready.`,
                                            )
                                        }
                                    >
                                        <Pencil className="size-3" />
                                        Edit
                                    </Button>
                                </div>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="h-8 border-rose-200 bg-white/85 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                    onClick={() =>
                                        toast.warning(
                                            `Delete confirmation required for ${client.code}.`,
                                        )
                                    }
                                >
                                    <Trash2 className="size-3" />
                                    Delete
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Add Client Modal */}
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
                <DialogContent className="glass-card max-w-lg border-slate-200/80">
                    <DialogHeader>
                        <DialogTitle>Add client</DialogTitle>
                        <DialogDescription>
                            Register a new corporate or SME client in the
                            directory.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitNewClient} className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label
                                    htmlFor="client-code"
                                    className="text-xs"
                                >
                                    Client code
                                </Label>
                                <Input
                                    id="client-code"
                                    required
                                    value={form.data.code}
                                    onChange={(e) =>
                                        form.setData(
                                            'code',
                                            e.target.value.toUpperCase(),
                                        )
                                    }
                                    placeholder="e.g. PETRONAS"
                                    className="h-8 text-xs"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label
                                    htmlFor="client-type"
                                    className="text-xs"
                                >
                                    Type
                                </Label>
                                <Select
                                    value={form.data.client_type}
                                    onValueChange={(v) =>
                                        form.setData('client_type', v)
                                    }
                                >
                                    <SelectTrigger
                                        id="client-type"
                                        size="sm"
                                        className="h-8 w-full text-xs"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="corporate">
                                            Corporate
                                        </SelectItem>
                                        <SelectItem value="sme">SME</SelectItem>
                                        <SelectItem value="individual">
                                            Individual
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="client-name" className="text-xs">
                                Company name
                            </Label>
                            <Input
                                id="client-name"
                                required
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                                placeholder="e.g. DESTINI BERHAD"
                                className="h-8 text-xs"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label htmlFor="client-pic" className="text-xs">
                                    Person in charge
                                </Label>
                                <Input
                                    id="client-pic"
                                    value={form.data.person_in_charge}
                                    onChange={(e) =>
                                        form.setData(
                                            'person_in_charge',
                                            e.target.value,
                                        )
                                    }
                                    className="h-8 text-xs"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label
                                    htmlFor="client-phone"
                                    className="text-xs"
                                >
                                    Phone
                                </Label>
                                <Input
                                    id="client-phone"
                                    value={form.data.phone}
                                    onChange={(e) =>
                                        form.setData('phone', e.target.value)
                                    }
                                    className="h-8 text-xs"
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor="client-email" className="text-xs">
                                Email
                            </Label>
                            <Input
                                id="client-email"
                                type="email"
                                value={form.data.email}
                                onChange={(e) =>
                                    form.setData('email', e.target.value)
                                }
                                className="h-8 text-xs"
                            />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setAddOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                size="sm"
                                disabled={form.processing}
                                className="bg-[#114b58] text-white hover:bg-[#0d3a44]"
                            >
                                Save client
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
