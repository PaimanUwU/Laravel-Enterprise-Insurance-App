export function formatRM(
    value: number | string | null | undefined,
    decimals = 0,
): string {
    const num = Number(value ?? 0);
    if (!Number.isFinite(num)) return 'RM 0';
    return `RM ${num.toLocaleString('en-MY', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    })}`;
}

export function formatShortDate(isoDate: string | null | undefined): string {
    if (!isoDate) return '—';
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return isoDate;
    return d.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

export function downloadCsv(
    filename: string,
    headers: string[],
    rows: (string | number | null | undefined)[][],
): void {
    const escape = (val: string | number | null | undefined) => {
        const s = String(val ?? '');
        if (s.includes(',') || s.includes('"') || s.includes('\n')) {
            return `"${s.replace(/"/g, '""')}"`;
        }
        return s;
    };
    const csv = [
        headers.map(escape).join(','),
        ...rows.map((r) => r.map(escape).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
