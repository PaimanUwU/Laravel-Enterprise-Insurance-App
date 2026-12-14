import { Head } from '@inertiajs/react';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

type CapabilityRow = {
    capability: string;
    detail: string;
    status: string;
};

export default function SystemStatus({
    capabilities,
    featuresCount,
    totalFeatures,
}: {
    capabilities: CapabilityRow[];
    featuresCount: number;
    totalFeatures: number;
}) {
    return (
        <>
            <Head title="System Status" />

            <div className="space-y-3.5">
                <div className="glass-card rounded-2xl p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-900">
                                What the system does – and what it does not
                            </h2>
                            <p className="text-xs text-slate-500">
                                Shared relational backend with role-based access
                                control and {featuresCount} of {totalFeatures}{' '}
                                modules enabled.
                            </p>
                        </div>
                        <Badge
                            variant="outline"
                            className="border-emerald-200 bg-emerald-50 text-xs text-emerald-700"
                        >
                            All core services operational
                        </Badge>
                    </div>

                    <Table caption="System Status Capabilities">
                        <TableHeader>
                            <TableRow>
                                <TableHead>Capability</TableHead>
                                <TableHead>How it works now</TableHead>
                                <TableHead className="text-right">
                                    Status
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {capabilities.map((row) => (
                                <TableRow key={row.capability}>
                                    <TableCell className="font-semibold text-slate-900">
                                        {row.capability}
                                    </TableCell>
                                    <TableCell className="text-xs text-slate-600">
                                        {row.detail}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Badge
                                            variant="outline"
                                            className="border-emerald-200 bg-emerald-50 text-[10.5px] font-semibold text-emerald-700"
                                        >
                                            {row.status}
                                        </Badge>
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
