import { Head, Link, useForm } from '@inertiajs/react';
import { ChevronLeft, Download, Eye, FileText, Upload } from 'lucide-react';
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
import InputError from '@/components/input-error';

type Business = {
    id: number;
    code: string;
    name: string;
    client_type: string;
    status: string;
    is_group: boolean;
    registration_no: string | null;
    industry: string | null;
    person_in_charge: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    state: string | null;
    notes: string | null;
    relationship: string;
    parent_company: string | null;
    group_name: string;
    account_manager: string | null;
    active_policies_count: number;
    open_claims_count: number;
};

type BusinessDocument = {
    id: number;
    title: string;
    file_name: string;
    mime_type: string | null;
    file_size: number;
    category: string;
    uploaded_by: string | null;
    uploaded_at: string | null;
    available: boolean;
};

const PAGE_SIZE = 5;

function formatFileSize(bytes: number): string {
    if (!bytes) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="min-w-0">
            <dt className="text-[11px] font-medium text-slate-400">{label}</dt>
            <dd className="mt-0.5 truncate text-xs font-medium text-slate-800">
                {value || 'Not provided'}
            </dd>
        </div>
    );
}

export default function BusinessDetails({
    business,
    documents,
}: {
    business: Business;
    documents: BusinessDocument[];
}) {
    const [uploadOpen, setUploadOpen] = React.useState(false);
    const [page, setPage] = React.useState(1);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const form = useForm({
        title: '',
        file: null as File | null,
    });

    const totalPages = Math.max(1, Math.ceil(documents.length / PAGE_SIZE));
    const visibleDocuments = documents.slice(
        (page - 1) * PAGE_SIZE,
        page * PAGE_SIZE,
    );
    const rangeStart = documents.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
    const rangeEnd = Math.min(page * PAGE_SIZE, documents.length);

    React.useEffect(() => {
        if (page > totalPages) setPage(totalPages);
    }, [page, totalPages]);

    const openUploadDialog = (open: boolean) => {
        setUploadOpen(open);
        if (!open) {
            form.reset();
            form.clearErrors();
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(`/businesses/${business.id}/documents`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                openUploadDialog(false);
                setPage(1);
            },
        });
    };

    const openDocument = (document: BusinessDocument, inline: boolean) => {
        if (!document.available) {
            toast.info('This sample document has no stored file yet.');
            return;
        }

        window.open(
            `/businesses/documents/${document.id}${inline ? '?inline=1' : ''}`,
            inline ? '_blank' : '_self',
        );
    };

    const statusLabel =
        business.status === 'existing_client' ? 'Active' : 'New client';
    const selectedFile = form.data.file;

    return (
        <>
            <Head title="Business details" />

            <div className="space-y-3.5">
                <Link
                    href="/businesses"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white/80 px-3 text-xs font-medium text-slate-600 transition hover:border-[#114b58]/30 hover:bg-white hover:text-[#114b58]"
                >
                    <ChevronLeft className="size-3.5" />
                    Back to businesses
                </Link>

                <section className="glass-card rounded-2xl p-4">
                    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                            <h2 className="truncate text-base font-semibold text-slate-900">
                                {business.name}
                            </h2>
                            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                                <Badge
                                    variant="outline"
                                    className="border-emerald-200 bg-emerald-50 text-[10.5px] text-emerald-700"
                                >
                                    <span className="size-1.5 rounded-full bg-emerald-500" />
                                    {statusLabel}
                                </Badge>
                                <span className="text-slate-300">·</span>
                                <span>{business.relationship}</span>
                                {(business.parent_company ||
                                    business.group_name) && (
                                    <>
                                        <span className="text-slate-300">
                                            ·
                                        </span>
                                        <span>
                                            {business.parent_company ??
                                                business.group_name}
                                        </span>
                                    </>
                                )}
                            </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2 text-[11px] text-slate-500">
                            <span className="rounded-lg border border-slate-200/80 bg-white/70 px-2.5 py-1 font-mono">
                                {business.code}
                            </span>
                        </div>
                    </div>

                    <dl className="grid gap-x-8 gap-y-4 border-t border-slate-200/60 pt-4 sm:grid-cols-2">
                        <Field
                            label="Legal company name"
                            value={business.name}
                        />
                        <Field
                            label="Registration number"
                            value={business.registration_no}
                        />
                        <Field
                            label="Business relationship"
                            value={business.relationship}
                        />
                        <Field
                            label="Registered address"
                            value={business.address}
                        />
                        <Field
                            label="Parent company"
                            value={business.parent_company}
                        />
                        <Field
                            label="Insurance contact"
                            value={business.account_manager}
                        />
                        <Field label="Industry" value={business.industry} />
                        <Field label="Contact email" value={business.email} />
                    </dl>
                </section>

                <section className="glass-card rounded-2xl p-4">
                    <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-900">
                                Stored documents
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Store any document related to this business.
                                Sample documents shown below.
                            </p>
                        </div>
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => openUploadDialog(true)}
                            className="h-8 bg-[#114b58] text-xs text-white hover:bg-[#0d3a44]"
                        >
                            <Upload className="size-3.5" />
                            Upload document
                        </Button>
                    </div>

                    <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] items-center gap-3 border-b border-slate-200/70 px-1 pb-2 text-[10.5px] font-semibold tracking-wider text-slate-400 uppercase">
                        <span>Document title</span>
                        <span>Document name</span>
                        <span className="pr-1 text-right">Actions</span>
                    </div>

                    {visibleDocuments.length === 0 ? (
                        <div className="py-10 text-center text-xs text-slate-400">
                            No documents stored for this business yet.
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-200/60">
                            {visibleDocuments.map((document) => (
                                <div
                                    key={document.id}
                                    className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] items-center gap-3 py-2.5 text-xs"
                                >
                                    <div className="flex min-w-0 items-center gap-2">
                                        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#114b58]/10 text-[#114b58]">
                                            <FileText className="size-3.5" />
                                        </span>
                                        <div className="min-w-0">
                                            <div className="truncate font-medium text-slate-800">
                                                {document.title}
                                            </div>
                                            <div className="truncate text-[10.5px] text-slate-400">
                                                {formatFileSize(
                                                    document.file_size,
                                                )}
                                                {document.uploaded_at
                                                    ? ` · ${document.uploaded_at}`
                                                    : ''}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="min-w-0 truncate font-mono text-[11px] text-slate-500">
                                        {document.file_name}
                                    </div>
                                    <div className="flex items-center justify-end gap-1.5">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                openDocument(document, true)
                                            }
                                            className="h-7 px-2.5 text-[11px]"
                                        >
                                            <Eye className="size-3" />
                                            View
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                openDocument(document, false)
                                            }
                                            className="h-7 px-2.5 text-[11px]"
                                        >
                                            <Download className="size-3" />
                                            Download
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/60 pt-2.5 text-[11px] text-slate-500">
                        <span>
                            {documents.length === 0
                                ? '0 documents'
                                : `${rangeStart}–${rangeEnd} of ${documents.length} documents`}{' '}
                            · {PAGE_SIZE} per page
                        </span>
                        <div className="flex items-center gap-1.5">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={page <= 1}
                                onClick={() =>
                                    setPage((p) => Math.max(1, p - 1))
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
                                    setPage((p) => Math.min(totalPages, p + 1))
                                }
                                className="h-7 px-2.5 text-[11px]"
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </section>
            </div>

            <Dialog open={uploadOpen} onOpenChange={openUploadDialog}>
                <DialogContent className="glass-card gap-4 border-slate-200/80 sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-base">
                            Upload document
                        </DialogTitle>
                        <DialogDescription className="text-xs">
                            Store a document for {business.name}.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submit} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="document-title"
                                className="text-xs font-medium text-slate-700"
                            >
                                Document title
                            </Label>
                            <Input
                                id="document-title"
                                value={form.data.title}
                                onChange={(e) =>
                                    form.setData('title', e.target.value)
                                }
                                placeholder="Enter a title"
                                className="h-8.5 bg-white/85 text-xs"
                            />
                            <InputError
                                message={form.errors.title}
                                className="text-[11px]"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-slate-700">
                                Document file
                            </Label>
                            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white/70 px-4 py-6">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    className="sr-only"
                                    onChange={(e) =>
                                        form.setData(
                                            'file',
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                />
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    className="h-8 bg-slate-100 text-xs text-[#114b58] hover:bg-slate-200"
                                >
                                    Choose file
                                </Button>
                                {selectedFile && (
                                    <span className="max-w-full truncate text-[11px] text-slate-500">
                                        {selectedFile.name}
                                    </span>
                                )}
                            </div>
                            <InputError
                                message={form.errors.file}
                                className="text-[11px]"
                            />
                            <p className="text-[11px] text-slate-400">
                                Any file type · Original filename is retained
                            </p>
                        </div>

                        <DialogFooter className="gap-2">
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => openUploadDialog(false)}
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
                                    ? 'Storing...'
                                    : 'Store document'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
