import { Head } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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

type StakeholderRow = {
    id: number;
    type: string;
    code: string | null;
    name: string;
    source_label: string | null;
    contact_person: string | null;
    email_addresses: string | null;
    phone: string | null;
};

export default function StakeholderDirectory({
    stakeholders,
}: {
    stakeholders: StakeholderRow[];
}) {
    const [typeFilter, setTypeFilter] = React.useState('all');
    const [search, setSearch] = React.useState('');

    const counts = {
        all: stakeholders.length,
        client: stakeholders.filter((s) => s.type === 'client').length,
        broker: stakeholders.filter((s) => s.type === 'broker').length,
        insurer: stakeholders.filter((s) => s.type === 'insurer').length,
        internal: stakeholders.filter((s) => s.type === 'internal').length,
    };

    const filtered = React.useMemo(() => {
        const q = search.trim().toLowerCase();
        return stakeholders.filter((s) => {
            if (typeFilter !== 'all' && s.type !== typeFilter) return false;
            if (!q) return true;
            return (
                s.name.toLowerCase().includes(q) ||
                (s.code ?? '').toLowerCase().includes(q) ||
                (s.contact_person ?? '').toLowerCase().includes(q) ||
                (s.email_addresses ?? '').toLowerCase().includes(q)
            );
        });
    }, [stakeholders, typeFilter, search]);

    return (
        <>
            <Head title="Stakeholder Directory" />

            <div className="space-y-3.5">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    {[
                        { label: 'Stakeholders', count: counts.all },
                        { label: 'Clients', count: counts.client },
                        { label: 'Brokers', count: counts.broker },
                        { label: 'Insurers', count: counts.insurer },
                        { label: 'Internal', count: counts.internal },
                    ].map((card) => (
                        <div
                            key={card.label}
                            className="glass-card rounded-2xl p-3.5"
                        >
                            <div className="text-[11px] font-semibold text-slate-500 uppercase">
                                {card.label}
                            </div>
                            <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                                {card.count}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="glass-card rounded-2xl p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/80 bg-white/75 p-0.5">
                                {[
                                    { key: 'all', label: `All ${counts.all}` },
                                    {
                                        key: 'client',
                                        label: `Clients ${counts.client}`,
                                    },
                                    {
                                        key: 'broker',
                                        label: `Brokers ${counts.broker}`,
                                    },
                                    {
                                        key: 'insurer',
                                        label: `Insurers ${counts.insurer}`,
                                    },
                                    {
                                        key: 'internal',
                                        label: `Internal ${counts.internal}`,
                                    },
                                ].map((pill) => (
                                    <button
                                        key={pill.key}
                                        type="button"
                                        onClick={() => setTypeFilter(pill.key)}
                                        className={cn(
                                            'h-7 cursor-pointer rounded-lg px-2.5 text-xs font-medium transition',
                                            typeFilter === pill.key
                                                ? 'bg-[#114b58] text-white'
                                                : 'text-slate-600 hover:text-slate-900',
                                        )}
                                    >
                                        {pill.label}
                                    </button>
                                ))}
                            </div>

                            <div className="relative w-56">
                                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search name, code, contact..."
                                    className="h-8 bg-white/85 pl-8 text-xs"
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="h-8 bg-white/85 text-xs"
                                onClick={() =>
                                    toast.info(
                                        'Insurer directory synced with stakeholders.',
                                    )
                                }
                            >
                                Add insurers from the insurer list
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                className="h-8 bg-[#114b58] text-xs text-white hover:bg-[#0d3a44]"
                                onClick={() =>
                                    toast.info('Add stakeholder dialog ready.')
                                }
                            >
                                <Plus className="size-3.5" />
                                Add stakeholder
                            </Button>
                        </div>
                    </div>

                    <Table caption="Stakeholder Directory">
                        <TableHeader>
                            <TableRow>
                                <TableHead>Type</TableHead>
                                <TableHead>Code</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Contact</TableHead>
                                <TableHead>Email Addresses</TableHead>
                                <TableHead>Phone</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filtered.map((s) => (
                                <TableRow key={s.id}>
                                    <TableCell>
                                        <Badge
                                            variant="outline"
                                            className="border-sky-200 bg-sky-50 text-[10.5px] text-[#114b58] capitalize"
                                        >
                                            {s.type}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="font-mono text-xs font-semibold text-slate-800">
                                        {s.code || '—'}
                                    </TableCell>
                                    <TableCell>
                                        <div className="font-semibold text-slate-900">
                                            {s.name}
                                        </div>
                                        {s.source_label && (
                                            <div className="text-[11px] text-slate-400">
                                                {s.source_label}
                                            </div>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-slate-700">
                                        {s.contact_person || '—'}
                                    </TableCell>
                                    <TableCell className="text-xs text-slate-600">
                                        {s.email_addresses || '—'}
                                    </TableCell>
                                    <TableCell className="text-xs text-slate-600">
                                        {s.phone || '—'}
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
