import { Head } from '@inertiajs/react';
import {
    Building,
    ChevronDown,
    Flame,
    HardHat,
    Home,
    Shield,
    TrendingDown,
} from 'lucide-react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatRM } from '@/lib/formatters';
import { cn } from '@/lib/utils';

type RateRow = {
    id: number;
    calculator_type: string;
    rate_category: string;
    code: string;
    name: string;
    description: string | null;
    covers: string | null;
    rate_percent: string | number;
    fixed_amount: string | number;
    is_recommended: boolean;
};

const HOME_TYPES = [
    'Terrace / link house',
    'Semi-detached',
    'Bungalow / detached',
    'Condominium / serviced apartment',
    'Apartment / flat',
];

export default function InsuranceCalculators({ rates }: { rates: RateRow[] }) {
    const [tab, setTab] = React.useState('home');
    const [homeType, setHomeType] = React.useState(HOME_TYPES[0]);
    const [houseowner, setHouseowner] = React.useState(true);
    const [householder, setHouseholder] = React.useState(false);
    const [buildingSum, setBuildingSum] = React.useState('450000');
    const [contentsSum, setContentsSum] = React.useState('80000');
    const [contentsWhere, setContentsWhere] = React.useState('in_home');
    const [fineTuneOpen, setFineTuneOpen] = React.useState(false);
    const [perilPreset, setPerilPreset] = React.useState<
        'basic' | 'recommended' | 'everything'
    >('recommended');

    const homePerils = React.useMemo(
        () =>
            rates.filter(
                (r) =>
                    r.calculator_type === 'home' &&
                    r.rate_category === 'addon_peril',
            ),
        [rates],
    );

    const [selectedPerils, setSelectedPerils] = React.useState<string[]>(() =>
        rates
            .filter(
                (r) =>
                    r.calculator_type === 'home' &&
                    r.rate_category === 'addon_peril' &&
                    r.is_recommended,
            )
            .map((r) => r.code),
    );

    const applyPreset = (preset: 'basic' | 'recommended' | 'everything') => {
        setPerilPreset(preset);
        if (preset === 'basic') setSelectedPerils([]);
        if (preset === 'recommended') {
            setSelectedPerils(
                homePerils.filter((p) => p.is_recommended).map((p) => p.code),
            );
        }
        if (preset === 'everything') {
            setSelectedPerils(homePerils.map((p) => p.code));
        }
    };

    const togglePeril = (code: string) => {
        setSelectedPerils((prev) =>
            prev.includes(code)
                ? prev.filter((c) => c !== code)
                : [...prev, code],
        );
    };

    const bldgVal = houseowner ? Math.max(0, Number(buildingSum) || 0) : 0;
    const contVal = householder ? Math.max(0, Number(contentsSum) || 0) : 0;
    const totalSum = bldgVal + contVal;

    const basePremium = bldgVal * 0.00132 + contVal * 0.0035;
    const perilsPremium = homePerils
        .filter((p) => selectedPerils.includes(p.code))
        .reduce((sum, p) => {
            const rate = Number(p.rate_percent) / 100;
            const applicableSum =
                p.covers === 'Building'
                    ? bldgVal
                    : p.covers === 'Contents'
                      ? contVal
                      : totalSum;
            return sum + applicableSum * rate;
        }, 0);
    const stampDuty = totalSum > 0 ? 10 : 0;
    const totalEstimate = basePremium + perilsPremium + stampDuty;

    return (
        <>
            <Head title="Insurance Calculators" />

            <Tabs value={tab} onValueChange={setTab} className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <TabsList className="flex-wrap">
                        <TabsTrigger value="home">
                            <Home className="size-3.5" />
                            Home Insurance
                        </TabsTrigger>
                        <TabsTrigger value="fire">
                            <Flame className="size-3.5" />
                            Fire Insurance
                        </TabsTrigger>
                        <TabsTrigger value="all_risks">
                            <Shield className="size-3.5" />
                            All Risks
                        </TabsTrigger>
                        <TabsTrigger value="consequential_loss">
                            <TrendingDown className="size-3.5" />
                            Consequential Loss
                        </TabsTrigger>
                        <TabsTrigger value="car">
                            <HardHat className="size-3.5" />
                            Contractors&apos; All Risk
                        </TabsTrigger>
                    </TabsList>

                    <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>Rates: Revised Fire Tariff 2.0 (PIAM)</span>
                        <Badge variant="outline" className="bg-white/80">
                            Rates &amp; charges
                        </Badge>
                    </div>
                </div>

                <TabsContent value="home">
                    <div className="grid gap-3.5 lg:grid-cols-12">
                        {/* Left Builder Column */}
                        <div className="space-y-3.5 lg:col-span-7">
                            {/* 1. Quick Estimate */}
                            <div className="glass-card space-y-3.5 rounded-2xl p-4">
                                <div className="flex items-center gap-2">
                                    <span className="flex size-5 items-center justify-center rounded-full bg-[#114b58] text-[11px] font-bold text-white">
                                        1
                                    </span>
                                    <h2 className="text-sm font-semibold text-slate-900">
                                        Quick estimate
                                    </h2>
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-xs text-slate-600">
                                        Type of home
                                    </Label>
                                    <div className="flex flex-wrap gap-1.5">
                                        {HOME_TYPES.map((type) => (
                                            <button
                                                key={type}
                                                type="button"
                                                onClick={() =>
                                                    setHomeType(type)
                                                }
                                                className={cn(
                                                    'cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition',
                                                    homeType === type
                                                        ? 'border-[#114b58] bg-[#114b58] text-white'
                                                        : 'border-slate-200 bg-white/80 text-slate-700 hover:bg-white',
                                                )}
                                            >
                                                {type}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid gap-3.5 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2">
                                            <Switch
                                                checked={houseowner}
                                                onCheckedChange={setHouseowner}
                                                aria-label="Toggle Houseowner building cover"
                                            />
                                            <span className="text-xs font-semibold text-slate-900">
                                                Houseowner{' '}
                                                <span className="font-normal text-slate-500">
                                                    – the building
                                                </span>
                                            </span>
                                        </div>
                                        <Label className="text-[11px] text-slate-500">
                                            Rebuilding cost (RM)
                                        </Label>
                                        <Input
                                            type="number"
                                            disabled={!houseowner}
                                            value={buildingSum}
                                            onChange={(e) =>
                                                setBuildingSum(e.target.value)
                                            }
                                            placeholder="e.g. 450,000"
                                            className="h-8 bg-white/85 text-xs"
                                        />
                                        <p className="text-[11px] text-slate-400">
                                            What it costs to rebuild – not the
                                            market price.
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2">
                                            <Switch
                                                checked={householder}
                                                onCheckedChange={setHouseholder}
                                                aria-label="Toggle Householder contents cover"
                                            />
                                            <span className="text-xs font-semibold text-slate-900">
                                                Householder{' '}
                                                <span className="font-normal text-slate-500">
                                                    – the contents
                                                </span>
                                            </span>
                                        </div>
                                        <Label className="text-[11px] text-slate-500">
                                            Value of the contents (RM)
                                        </Label>
                                        <Input
                                            type="number"
                                            disabled={!householder}
                                            value={contentsSum}
                                            onChange={(e) =>
                                                setContentsSum(e.target.value)
                                            }
                                            placeholder="e.g. 80,000"
                                            className="h-8 bg-white/85 text-xs"
                                        />
                                        <Select
                                            value={contentsWhere}
                                            onValueChange={setContentsWhere}
                                            disabled={!householder}
                                        >
                                            <SelectTrigger
                                                size="sm"
                                                className="h-8 w-full bg-white/85 text-xs"
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="in_home">
                                                    In the home (house, flat or
                                                    apartment)
                                                </SelectItem>
                                                <SelectItem value="strata">
                                                    Multi-storey residential
                                                    strata
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>

                            {/* 2. Fine-tune Accordion */}
                            <div className="glass-card rounded-2xl p-4">
                                <button
                                    type="button"
                                    onClick={() => setFineTuneOpen((v) => !v)}
                                    className="flex w-full cursor-pointer items-center justify-between text-left"
                                >
                                    <span className="flex items-center gap-2">
                                        <span className="flex size-5 items-center justify-center rounded-full bg-slate-200 text-[11px] font-bold text-slate-700">
                                            2
                                        </span>
                                        <span className="text-sm font-semibold text-slate-900">
                                            Fine-tune
                                        </span>
                                        <span className="text-xs text-slate-400">
                                            state, construction, age – optional
                                        </span>
                                    </span>
                                    <ChevronDown
                                        className={cn(
                                            'size-4 text-slate-400 transition-transform',
                                            fineTuneOpen && 'rotate-180',
                                        )}
                                    />
                                </button>
                                {fineTuneOpen && (
                                    <div className="mt-3 grid gap-3 border-t border-slate-200/70 pt-3 sm:grid-cols-2">
                                        <div className="space-y-1">
                                            <Label className="text-[11px] text-slate-500">
                                                State
                                            </Label>
                                            <Input
                                                defaultValue="Selangor / WP Kuala Lumpur"
                                                className="h-8 bg-white/85 text-xs"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-[11px] text-slate-500">
                                                Construction class
                                            </Label>
                                            <Input
                                                defaultValue="Class 1A (Brick & Tile)"
                                                className="h-8 bg-white/85 text-xs"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* 3. Add-on Perils */}
                            <div className="glass-card rounded-2xl p-4">
                                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className="flex size-5 items-center justify-center rounded-full bg-[#114b58] text-[11px] font-bold text-white">
                                            3
                                        </span>
                                        <h2 className="text-sm font-semibold text-slate-900">
                                            Add-on perils
                                        </h2>
                                    </div>
                                    <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white/80 p-0.5 text-xs">
                                        {(
                                            [
                                                'basic',
                                                'recommended',
                                                'everything',
                                            ] as const
                                        ).map((p) => (
                                            <button
                                                key={p}
                                                type="button"
                                                onClick={() => applyPreset(p)}
                                                className={cn(
                                                    'cursor-pointer rounded-md px-2.5 py-1 capitalize transition',
                                                    perilPreset === p
                                                        ? 'bg-[#114b58] font-medium text-white'
                                                        : 'text-slate-600 hover:text-slate-900',
                                                )}
                                            >
                                                {p === 'basic'
                                                    ? 'Basic only'
                                                    : p}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="divide-y divide-slate-200/60">
                                    {homePerils.map((peril) => {
                                        const checked = selectedPerils.includes(
                                            peril.code,
                                        );
                                        return (
                                            <label
                                                key={peril.id}
                                                className="flex cursor-pointer items-start justify-between gap-3 py-2.5 text-xs"
                                            >
                                                <div className="flex items-start gap-2.5">
                                                    <Checkbox
                                                        checked={checked}
                                                        onCheckedChange={() =>
                                                            togglePeril(
                                                                peril.code,
                                                            )
                                                        }
                                                        className="mt-0.5"
                                                    />
                                                    <div>
                                                        <div className="flex flex-wrap items-center gap-1.5 font-semibold text-slate-900">
                                                            <span>
                                                                {peril.name}
                                                            </span>
                                                            {peril.is_recommended && (
                                                                <Badge
                                                                    variant="outline"
                                                                    className="border-sky-200 bg-sky-50 text-[10px] text-[#114b58]"
                                                                >
                                                                    recommended
                                                                </Badge>
                                                            )}
                                                        </div>
                                                        <p className="mt-0.5 text-[11px] text-slate-500">
                                                            {peril.description}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex shrink-0 items-center gap-4 text-right text-[11px]">
                                                    <span className="text-slate-400">
                                                        {peril.covers}
                                                    </span>
                                                    <span className="w-14 font-mono font-semibold text-slate-800">
                                                        {Number(
                                                            peril.rate_percent,
                                                        )}
                                                        %
                                                    </span>
                                                </div>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Right Sticky Summary */}
                        <div className="lg:col-span-5">
                            <div className="glass-card sticky top-20 space-y-3 rounded-2xl p-4">
                                <h2 className="text-sm font-semibold text-slate-900">
                                    Your estimate
                                </h2>
                                {totalSum <= 0 ? (
                                    <p className="text-xs text-slate-500">
                                        • Enter the rebuilding cost of the
                                        building or contents value.
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        <div className="rounded-xl bg-[#114b58]/8 p-3.5">
                                            <div className="text-[11px] font-medium text-slate-500">
                                                Estimated Annual Payable
                                            </div>
                                            <div className="mt-1 text-2xl font-bold text-[#114b58] tabular-nums">
                                                {formatRM(totalEstimate, 2)}
                                            </div>
                                            <div className="mt-0.5 text-[11px] text-slate-500">
                                                {homeType} · Sum insured{' '}
                                                {formatRM(totalSum)}
                                            </div>
                                        </div>

                                        <div className="divide-y divide-slate-200/60 text-xs">
                                            <div className="flex justify-between py-2">
                                                <span className="text-slate-600">
                                                    Base tariff premium
                                                </span>
                                                <span className="font-medium tabular-nums">
                                                    {formatRM(basePremium, 2)}
                                                </span>
                                            </div>
                                            <div className="flex justify-between py-2">
                                                <span className="text-slate-600">
                                                    Add-on perils (
                                                    {selectedPerils.length}{' '}
                                                    selected)
                                                </span>
                                                <span className="font-medium tabular-nums">
                                                    {formatRM(perilsPremium, 2)}
                                                </span>
                                            </div>
                                            <div className="flex justify-between py-2">
                                                <span className="text-slate-600">
                                                    Stamp duty
                                                </span>
                                                <span className="font-medium tabular-nums">
                                                    {formatRM(stampDuty, 2)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </TabsContent>

                {(
                    ['fire', 'all_risks', 'consequential_loss', 'car'] as const
                ).map((calcType) => {
                    const calcRates = rates.filter(
                        (r) => r.calculator_type === calcType,
                    );
                    return (
                        <TabsContent key={calcType} value={calcType}>
                            <div className="glass-card space-y-3 rounded-2xl p-4">
                                <div className="flex items-center gap-2">
                                    <Building className="size-4 text-[#114b58]" />
                                    <h2 className="text-sm font-semibold text-slate-900 capitalize">
                                        {calcType.replace('_', ' ')} Tariff
                                        Reference
                                    </h2>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {calcRates.map((r) => (
                                        <div
                                            key={r.id}
                                            className="rounded-xl border border-slate-200/70 bg-white/80 p-3.5 text-xs"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="font-semibold text-slate-900">
                                                    {r.name}
                                                </span>
                                                <Badge variant="outline">
                                                    {Number(r.rate_percent)}%
                                                </Badge>
                                            </div>
                                            <p className="mt-1 text-slate-500">
                                                {r.description}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setTab('home')}
                                >
                                    Switch to Home Insurance Estimator
                                </Button>
                            </div>
                        </TabsContent>
                    );
                })}
            </Tabs>
        </>
    );
}
