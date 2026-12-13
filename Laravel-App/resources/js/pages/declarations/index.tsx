import { Head } from '@inertiajs/react';
import { FileSpreadsheet, Info, Search } from 'lucide-react';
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
import { downloadCsv, formatShortDate } from '@/lib/formatters';

type DeclarationRow = {
    id: number;
    declaration_date: string;
    declarant_name: string;
    nric_masked: string;
    module: string;
    action: string;
    record_reference: string;
    entered_at: string;
    client?: { code: string; name: string } | null;
};

export default function RecordDeclarations({
    declarations,
}: {
    declarations: DeclarationRow[];
}) {
    const [search, setSearch] = React.useState('');
    const [moduleFilter, setModuleFilter] = React.useState('all');

    const modules = React.useMemo(
        () => Array.from(new Set(declarations.map((d) => d.module))).sort(),
        [declarations],
    );

    const filtered = React.useMemo(() => {
        const q = search.trim().toLowerCase();
        return declarations.filter((d) => {
            if (moduleFilter !== 'all' && d.module !== moduleFilter)
                return false;
            if (!q) return true;
            return (
                d.declarant_name.toLowerCase().includes(q) ||
                d.nric_masked.toLowerCase().includes(q) ||
                d.record_reference.toLowerCase().includes(q) ||
                d.action.toLowerCase().includes(q)
            );
        });
    }, [declarations, search, moduleFilter]);

    const handleExport = () => {
        downloadCsv(
            'record_declarations.csv',
            [
                'Date',
                'Name',
                'NRIC No.',
                'Module',
                'Action',
                'Record',
                'Client',
                'Entered',
            ],
            filtered.map((d) => [
                d.declaration_date,
                d.declarant_name,
                d.nric_masked,
                d.module,
                d.action,
                d.record_reference,
                d.client?.code ?? '',
                d.entered_at,
            ]),
        );
        toast.success('Declarations log exported to CSV.');
    };

    return (
        <>
            <Head title="Record Declarations" />

            <div className="space-y-3.5">
                <div className="glass-card flex flex-wrap items-center justify-between gap-2.5 rounded-2xl p-3">
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                        <div className="relative min-w-[240px] flex-1 sm:max-w-xs">
                            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search name, NRIC, record or action..."
                                className="h-8 bg-white/85 pl-8 text-xs"
                            />
                        </div>
                        <Select
                            value={moduleFilter}
                            onValueChange={setModuleFilter}
                        >
                            <SelectTrigger
                                size="sm"
                                className="h-8 w-52 bg-white/85 text-xs"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All modules</SelectItem>
                                {modules.map((m) => (
                                    <SelectItem key={m} value={m}>
                                        {m}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-8 bg-white/85 text-xs"
                        onClick={handleExport}
                    >
                        <FileSpreadsheet className="size-3.5" />
                        Export CSV
                    </Button>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white/75 px-3.5 py-2 text-xs text-slate-600">
                    <Info className="size-3.5 shrink-0 text-[#114b58]" />
                    <span>
                        Every entry or change in the Policy Register, Risk
                        Register, Asset Management, Employee Benefits and Claims
                        Tracking is recorded here with the declared name, NRIC
                        number and date.
                    </span>
                </div>

                <div className="glass-card rounded-2xl p-4">
                    <Table caption="Record Declarations">
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>NRIC No.</TableHead>
                                <TableHead>Module</TableHead>
                                <TableHead>Action</TableHead>
                                <TableHead>Record</TableHead>
                                <TableHead>Client</TableHead>
                                <TableHead>Entered</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filtered.map((d) => (
                                <TableRow key={d.id}>
                                    <TableCell className="whitespace-nowrap text-slate-600">
                                        {formatShortDate(d.declaration_date)}
                                    </TableCell>
                                    <TableCell className="font-semibold text-slate-900">
                                        {d.declarant_name}
                                    </TableCell>
                                    <TableCell className="font-mono text-xs text-slate-600">
                                        {d.nric_masked}
                                    </TableCell>
                                    <TableCell className="text-slate-700">
                                        {d.module}
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant="outline"
                                            className="text-[10.5px] capitalize"
                                        >
                                            {d.action}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="font-mono text-xs text-[#114b58]">
                                        {d.record_reference}
                                    </TableCell>
                                    <TableCell>
                                        {d.client?.code ?? '—'}
                                    </TableCell>
                                    <TableCell className="font-mono text-[11.5px] text-slate-500">
                                        {d.entered_at
                                            ?.slice(0, 16)
                                            .replace('T', ' ')}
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
