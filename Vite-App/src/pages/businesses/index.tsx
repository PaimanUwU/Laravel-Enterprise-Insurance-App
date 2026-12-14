import { Head, Link, useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import * as React from 'react';
import InputError from '@/components/input-error';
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

type CompanyRow = {
    id: number;
    code: string;
    name: string;
    client_type: string;
    status: string;
    industry: string | null;
    is_group: boolean;
    relationship: string;
    parent_company: string | null;
    account_manager: string | null;
    active_policies_count: number;
    open_claims_count: number;
};

type GroupSummary = {
    name: string;
    parent_company: string | null;
    count: number;
};

type ParentOption = {
    id: number;
    code: string;
    name: string;
};

const PAGE_SIZE = 5;

const INDUSTRIES = [
    'Aerospace',
    'Aviation',
    'Construction',
    'Diversified',
    'Energy',
    'Engineering',
    'Finance',
    'IT systems',
    'Manufacturing',
    'Services',
    'Technology',
    'Other',
];

export default function Businesses({
    companies,
    group,
    parents,
    default_parent_id,
}: {
    companies: CompanyRow[];
    group: GroupSummary;
    parents: ParentOption[];
    default_parent_id: number | null;
}) {
    const [page, setPage] = React.useState(1);
    const [registerOpen, setRegisterOpen] = React.useState(false);

    const form = useForm({
        name: '',
        registration_no: '',
        parent_client_id: default_parent_id ? String(default_parent_id) : '',
        industry: '',
        address: '',
        person_in_charge: '',
        email: '',
        phone: '',
    });

    const totalPages = Math.max(1, Math.ceil(companies.length / PAGE_SIZE));
    const visibleCompanies = companies.slice(
        (page - 1) * PAGE_SIZE,
        page * PAGE_SIZE,
    );
    const rangeStart = companies.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
    const rangeEnd = Math.min(page * PAGE_SIZE, companies.length);

    React.useEffect(() => {
        if (page > totalPages) setPage(totalPages);
    }, [page, totalPages]);

    const openRegister = (open: boolean) => {
        setRegisterOpen(open);
        if (!open) {
            form.reset();
            form.clearErrors();
        }
    };

    const submitRegister = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/businesses', {
            preserveScroll: true,
            onSuccess: () => openRegister(false),
        });
    };

    return (
        <>
            <Head title="Businesses" />

            <div className="space-y-3.5">
                <section className="glass-card rounded-2xl p-4">
                    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold text-slate-900">
                                Your group companies
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                {group.count} companies in {group.name} · Manage
                                each company&apos;s insurance in one workspace.
                            </p>
                        </div>
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => openRegister(true)}
                            className="h-8 bg-[#114b58] text-xs text-white hover:bg-[#0d3a44]"
                        >
                            <Plus className="size-3.5" />
                            Register business
                        </Button>
                    </div>

                    <Table caption="Group companies">
                        <TableHeader>
                            <TableRow>
                                <TableHead>Company</TableHead>
                                <TableHead>Relationship</TableHead>
                                <TableHead>Industry</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {visibleCompanies.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={5}
                                        className="py-12 text-center text-xs text-slate-400"
                                    >
                                        No companies registered in this group
                                        yet.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                visibleCompanies.map((company) => (
                                    <TableRow key={company.id}>
                                        <TableCell className="font-medium text-slate-800">
                                            {company.name}
                                        </TableCell>
                                        <TableCell className="text-slate-600">
                                            {company.relationship}
                                        </TableCell>
                                        <TableCell className="text-slate-600">
                                            {company.industry ?? '—'}
                                        </TableCell>
                                        <TableCell>
                                            <span
                                                className={
                                                    company.status ===
                                                    'existing_client'
                                                        ? 'text-xs font-medium text-emerald-600'
                                                        : 'text-xs font-medium text-sky-600'
                                                }
                                            >
                                                {company.status ===
                                                'existing_client'
                                                    ? 'Active'
                                                    : 'New client'}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                asChild
                                                variant="outline"
                                                size="sm"
                                                className="h-7 px-3 text-[11px]"
                                            >
                                                <Link
                                                    href={`/businesses/${company.code}`}
                                                >
                                                    Manage
                                                </Link>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                        <span>
                            {companies.length === 0
                                ? '0 companies'
                                : `${rangeStart}–${rangeEnd} of ${companies.length} companies`}{' '}
                            · {PAGE_SIZE} per page
                        </span>
                        <div className="flex items-center gap-1.5">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={page <= 1}
                                onClick={() =>
                                    setPage((current) =>
                                        Math.max(1, current - 1),
                                    )
                                }
                                className="h-7 px-2.5 text-[11px]"
                            >
                                Previous
                            </Button>
                            <span className="px-1.5 tabular-nums">
                                Page {page} of {totalPages}
                            </span>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={page >= totalPages}
                                onClick={() =>
                                    setPage((current) =>
                                        Math.min(totalPages, current + 1),
                                    )
                                }
                                className="h-7 px-2.5 text-[11px]"
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </section>
            </div>

            <Dialog open={registerOpen} onOpenChange={openRegister}>
                <DialogContent className="glass-card gap-4 border-slate-200/80 sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-base">
                            Register business
                        </DialogTitle>
                        <DialogDescription className="text-xs">
                            Add a company owned by your group. Its policies,
                            assets and claims stay linked to that company.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitRegister} className="space-y-4">
                        <div className="grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-slate-700">
                                    Legal company name{' '}
                                    <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                    value={form.data.name}
                                    onChange={(e) =>
                                        form.setData('name', e.target.value)
                                    }
                                    placeholder="e.g. Destini Energy Sdn Bhd"
                                    className="h-8.5 bg-white/85 text-xs"
                                />
                                <InputError
                                    message={form.errors.name}
                                    className="text-[11px]"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-slate-700">
                                    Registration number (SSM){' '}
                                    <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                    value={form.data.registration_no}
                                    onChange={(e) =>
                                        form.setData(
                                            'registration_no',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Enter company registration number"
                                    className="h-8.5 bg-white/85 text-xs"
                                />
                                <InputError
                                    message={form.errors.registration_no}
                                    className="text-[11px]"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-slate-700">
                                    Parent company{' '}
                                    <span className="text-rose-500">*</span>
                                </Label>
                                <Select
                                    value={form.data.parent_client_id}
                                    onValueChange={(value) =>
                                        form.setData('parent_client_id', value)
                                    }
                                >
                                    <SelectTrigger
                                        size="sm"
                                        className="h-8.5 w-full bg-white/85 text-xs"
                                    >
                                        <SelectValue placeholder="Select parent company" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {parents.map((parent) => (
                                            <SelectItem
                                                key={parent.id}
                                                value={String(parent.id)}
                                            >
                                                {parent.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError
                                    message={form.errors.parent_client_id}
                                    className="text-[11px]"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-slate-700">
                                    Industry{' '}
                                    <span className="text-rose-500">*</span>
                                </Label>
                                <Select
                                    value={form.data.industry}
                                    onValueChange={(value) =>
                                        form.setData('industry', value)
                                    }
                                >
                                    <SelectTrigger
                                        size="sm"
                                        className="h-8.5 w-full bg-white/85 text-xs"
                                    >
                                        <SelectValue placeholder="Select industry" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {INDUSTRIES.map((industry) => (
                                            <SelectItem
                                                key={industry}
                                                value={industry}
                                            >
                                                {industry}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError
                                    message={form.errors.industry}
                                    className="text-[11px]"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-slate-700">
                                    Registered address{' '}
                                    <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                    value={form.data.address}
                                    onChange={(e) =>
                                        form.setData('address', e.target.value)
                                    }
                                    placeholder="Street, city, state and postcode"
                                    className="h-8.5 bg-white/85 text-xs"
                                />
                                <InputError
                                    message={form.errors.address}
                                    className="text-[11px]"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-slate-700">
                                    Insurance contact{' '}
                                    <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                    value={form.data.person_in_charge}
                                    onChange={(e) =>
                                        form.setData(
                                            'person_in_charge',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Full name"
                                    className="h-8.5 bg-white/85 text-xs"
                                />
                                <InputError
                                    message={form.errors.person_in_charge}
                                    className="text-[11px]"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-slate-700">
                                    Contact email{' '}
                                    <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                    type="email"
                                    value={form.data.email}
                                    onChange={(e) =>
                                        form.setData('email', e.target.value)
                                    }
                                    placeholder="name@company.com"
                                    className="h-8.5 bg-white/85 text-xs"
                                />
                                <InputError
                                    message={form.errors.email}
                                    className="text-[11px]"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium text-slate-700">
                                    Contact phone{' '}
                                    <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                    value={form.data.phone}
                                    onChange={(e) =>
                                        form.setData('phone', e.target.value)
                                    }
                                    placeholder="e.g. +60 3 1234 5678"
                                    className="h-8.5 bg-white/85 text-xs"
                                />
                                <InputError
                                    message={form.errors.phone}
                                    className="text-[11px]"
                                />
                            </div>
                        </div>

                        <DialogFooter className="items-center justify-between gap-3 sm:justify-between">
                            <p className="mr-auto text-[11px] text-slate-500">
                                <span className="text-rose-500">*</span>{' '}
                                Required fields
                            </p>
                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => openRegister(false)}
                                    className="h-8 text-xs"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={form.processing}
                                    className="h-8 bg-[#114b58] text-xs text-white hover:bg-[#0d3a44]"
                                >
                                    {form.processing
                                        ? 'Registering...'
                                        : 'Register business'}
                                </Button>
                            </div>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
