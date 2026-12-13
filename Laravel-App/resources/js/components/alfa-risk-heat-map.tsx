import { cn } from '@/lib/utils';

export type HeatMapCell = {
    likelihood: number;
    impact: number;
    score: number;
    band: string;
    count: number;
};

const BAND_STYLES: Record<string, string> = {
    Low: 'bg-[#dcf3e4]/85 text-[#1f6241] border-[#bfe8cd] hover:bg-[#cdecd7]',
    Med: 'bg-[#fbf1cb]/90 text-[#866316] border-[#f2df9c] hover:bg-[#f9e9b0]',
    High: 'bg-[#fce2c4]/90 text-[#9c4c1b] border-[#f5c794] hover:bg-[#fad3a8]',
    Crit: 'bg-[#fad4d4]/90 text-[#9d2d2d] border-[#f2b2b2] hover:bg-[#f7c0c0]',
    Ext: 'bg-[#fad4d4]/90 text-[#9d2d2d] border-[#f2b2b2] hover:bg-[#f7c0c0]',
};

export function AlfaRiskHeatMap({
    cells,
    selectedCell,
    onCellClick,
    showAxes = false,
}: {
    cells: HeatMapCell[];
    selectedCell?: { likelihood: number; impact: number } | null;
    onCellClick?: (cell: HeatMapCell) => void;
    showAxes?: boolean;
}) {
    return (
        <div className="space-y-2">
            <div
                className={cn('flex items-stretch gap-2', !showAxes && 'block')}
            >
                {showAxes && (
                    <div className="flex flex-col justify-between py-3 text-[10px] font-medium text-slate-400">
                        {[5, 4, 3, 2, 1].map((l) => (
                            <span
                                key={l}
                                className="flex h-10 items-center justify-center"
                            >
                                {l}
                            </span>
                        ))}
                    </div>
                )}
                <div className="grid flex-1 grid-cols-5 gap-1.5">
                    {cells.map((cell) => {
                        const isSelected =
                            selectedCell?.likelihood === cell.likelihood &&
                            selectedCell?.impact === cell.impact;

                        return (
                            <button
                                key={`${cell.likelihood}-${cell.impact}`}
                                type="button"
                                onClick={() => onCellClick?.(cell)}
                                title={`Likelihood ${cell.likelihood} × Impact ${cell.impact} (Score ${cell.score} · ${cell.band === 'Crit' ? 'Critical / Extreme' : cell.band}) · ${cell.count} open risks`}
                                className={cn(
                                    'flex h-11 cursor-pointer flex-col items-center justify-center rounded-[12px] border text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] transition-all',
                                    BAND_STYLES[cell.band] ?? BAND_STYLES.Low,
                                    isSelected &&
                                        'ring-2 ring-[#114b58] ring-offset-1',
                                    cell.count > 0 && 'font-semibold',
                                )}
                            >
                                <span className="text-xs leading-none font-semibold tabular-nums">
                                    {cell.count}
                                </span>
                                <span className="mt-0.5 text-[10px] leading-none opacity-85">
                                    {cell.band}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>
            {showAxes && (
                <div className="flex items-center justify-between pl-4 text-[10px] font-medium text-slate-400">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <span key={i} className="flex-1 text-center">
                            {i}
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}
