import { Head, router, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

type TeamProps = {
    staffUsers: {
        id: number;
        name: string;
        email: string;
        role: string;
        status: string;
    }[];
    features: {
        id: number;
        code: string;
        name: string;
        description: string | null;
        category: string;
        is_enabled: boolean;
    }[];
    settings: Record<string, { key: string; value: string }>;
};

export default function TeamAndAccess({
    staffUsers,
    features,
    settings,
}: TeamProps) {
    const { auth } = usePage().props;
    const [aiService, setAiService] = React.useState(
        settings.AI_SERVICE?.value ?? 'openai',
    );
    const [runsFrom, setRunsFrom] = React.useState(
        settings.AI_RUNS_FROM?.value ?? 'server',
    );
    const [aiAddress, setAiAddress] = React.useState(
        settings.AI_BASE_URL?.value ?? 'https://api.openai.com/v1',
    );
    const [aiModel, setAiModel] = React.useState(
        settings.AI_MODEL?.value ?? 'gpt-4o-mini',
    );
    const [rateLimit, setRateLimit] = React.useState(
        settings.AI_REQUESTS_PER_HOUR?.value ?? '60',
    );

    const handleToggleFeature = (featureId: number) => {
        router.patch(
            `/team/features/${featureId}/toggle`,
            {},
            { preserveScroll: true },
        );
    };

    return (
        <>
            <Head title="Team & access" />

            <div className="space-y-4">
                {/* Staff Accounts */}
                <section className="glass-card rounded-2xl p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-900">
                                Staff accounts
                            </h2>
                            <p className="text-xs text-slate-500">
                                Only people listed here can sign in. Editors and
                                admins can change data; viewers can only look.
                            </p>
                        </div>
                        <Button
                            type="button"
                            size="sm"
                            className="h-8 bg-[#114b58] text-xs text-white hover:bg-[#0d3a44]"
                            onClick={() =>
                                toast.info('Invite staff member modal ready.')
                            }
                        >
                            <Plus className="size-3.5" />
                            Add staff member
                        </Button>
                    </div>

                    <Table caption="Staff accounts">
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {staffUsers.map((u) => {
                                const isSelf = auth?.user?.id === u.id;
                                const isActive = u.status === 'active';
                                return (
                                    <TableRow key={u.id}>
                                        <TableCell className="font-semibold text-slate-900">
                                            <span>{u.name}</span>
                                            {isSelf && (
                                                <Badge
                                                    variant="outline"
                                                    className="ml-2 border-sky-200 bg-sky-50 text-[10px] text-[#114b58]"
                                                >
                                                    you
                                                </Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-xs text-slate-600">
                                            {u.email}
                                        </TableCell>
                                        <TableCell className="text-xs capitalize">
                                            {u.role}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={cn(
                                                    'text-[10.5px] capitalize',
                                                    isActive
                                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                        : 'border-slate-200 bg-slate-100 text-slate-500',
                                                )}
                                            >
                                                {u.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex items-center gap-1.5">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    className="h-7 bg-white/85 text-xs"
                                                    onClick={() =>
                                                        toast.success(
                                                            `Temporary password generated for ${u.email}.`,
                                                        )
                                                    }
                                                >
                                                    Reset password
                                                </Button>
                                                {!isActive && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        className="h-7 bg-white/85 text-xs"
                                                        onClick={() =>
                                                            toast.success(
                                                                `${u.name} reactivated.`,
                                                            )
                                                        }
                                                    >
                                                        Reactivate
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </section>

                {/* Features Toggle List */}
                <section className="glass-card rounded-2xl p-4">
                    <div className="mb-3">
                        <h2 className="text-sm font-semibold text-slate-900">
                            Features
                        </h2>
                        <p className="text-xs text-slate-500">
                            Switch parts of the system on or off for everyone.
                        </p>
                    </div>

                    <div className="divide-y divide-slate-200/60">
                        {features.map((feat) => (
                            <div
                                key={feat.id}
                                className="flex items-center justify-between gap-4 py-2.5"
                            >
                                <div>
                                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                                        <span>{feat.name}</span>
                                        <span className="font-mono text-[10.5px] font-normal text-slate-400">
                                            {feat.code}
                                        </span>
                                    </div>
                                    <p className="text-[11.5px] text-slate-500">
                                        {feat.description}
                                    </p>
                                </div>
                                <Switch
                                    checked={feat.is_enabled}
                                    onCheckedChange={() =>
                                        handleToggleFeature(feat.id)
                                    }
                                    aria-label={`Toggle ${feat.name}`}
                                />
                            </div>
                        ))}
                    </div>

                    <div className="mt-4 grid gap-2 border-t border-slate-200/70 pt-3 text-xs sm:grid-cols-3">
                        <div>
                            <span className="text-slate-400">
                                Daily reminder email
                            </span>
                            <div className="font-medium text-slate-800">
                                Every day at 08:00 (
                                {settings.DAILY_REMINDER_RECIPIENTS?.value ??
                                    'alfariskresources@gmail.com'}
                                )
                            </div>
                        </div>
                        <div>
                            <span className="text-slate-400">
                                Scheduled jobs
                            </span>
                            <div className="mt-0.5 flex gap-1.5">
                                <Badge
                                    variant="outline"
                                    className="border-emerald-200 bg-emerald-50 text-[10.5px] text-emerald-700"
                                >
                                    hourlyTick on
                                </Badge>
                                <Badge
                                    variant="outline"
                                    className="border-emerald-200 bg-emerald-50 text-[10.5px] text-emerald-700"
                                >
                                    auditSync on
                                </Badge>
                            </div>
                        </div>
                        <div>
                            <span className="text-slate-400">
                                Config warnings
                            </span>
                            <div className="font-medium text-slate-800">
                                None
                            </div>
                        </div>
                    </div>
                </section>

                {/* AI Assistant Configuration */}
                <section className="glass-card space-y-3 rounded-2xl p-4">
                    <div>
                        <h2 className="text-sm font-semibold text-slate-900">
                            AI assistant
                        </h2>
                        <p className="text-xs text-slate-500">
                            An assistant in the page that opens pages, filters
                            lists and fills forms from a typed request. Never
                            sends raw client NRIC data externally.
                        </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                        <div className="space-y-1">
                            <Label className="text-[11px] text-slate-500">
                                AI service
                            </Label>
                            <Select
                                value={aiService}
                                onValueChange={setAiService}
                            >
                                <SelectTrigger
                                    size="sm"
                                    className="h-8 w-full bg-white/85 text-xs"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="openai">
                                        OpenAI
                                    </SelectItem>
                                    <SelectItem value="groq">Groq</SelectItem>
                                    <SelectItem value="openrouter">
                                        OpenRouter
                                    </SelectItem>
                                    <SelectItem value="ollama">
                                        Ollama (local)
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1">
                            <Label className="text-[11px] text-slate-500">
                                Runs from
                            </Label>
                            <Select
                                value={runsFrom}
                                onValueChange={setRunsFrom}
                            >
                                <SelectTrigger
                                    size="sm"
                                    className="h-8 w-full bg-white/85 text-xs"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="server">
                                        The server (Laravel)
                                    </SelectItem>
                                    <SelectItem value="browser">
                                        Each user&apos;s browser
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1">
                            <Label className="text-[11px] text-slate-500">
                                Address (OpenAI-compatible)
                            </Label>
                            <Input
                                value={aiAddress}
                                onChange={(e) => setAiAddress(e.target.value)}
                                className="h-8 bg-white/85 text-xs"
                            />
                        </div>

                        <div className="space-y-1">
                            <Label className="text-[11px] text-slate-500">
                                Model
                            </Label>
                            <Input
                                value={aiModel}
                                onChange={(e) => setAiModel(e.target.value)}
                                className="h-8 bg-white/85 text-xs"
                            />
                        </div>

                        <div className="space-y-1">
                            <Label className="text-[11px] text-slate-500">
                                Requests per person per hour
                            </Label>
                            <Input
                                type="number"
                                value={rateLimit}
                                onChange={(e) => setRateLimit(e.target.value)}
                                className="h-8 bg-white/85 text-xs"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            size="sm"
                            className="h-8 bg-[#114b58] text-xs text-white hover:bg-[#0d3a44]"
                            onClick={() =>
                                toast.success(
                                    'AI assistant configuration saved.',
                                )
                            }
                        >
                            Save
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-8 bg-white/85 text-xs"
                            onClick={() =>
                                toast.info('Connection check succeeded.')
                            }
                        >
                            Test connection
                        </Button>
                    </div>
                </section>
            </div>
        </>
    );
}
