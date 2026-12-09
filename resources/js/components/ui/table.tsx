import * as React from 'react';
import { cn } from '@/lib/utils';

function Table({
    className,
    containerClassName,
    caption,
    ...props
}: React.ComponentProps<'table'> & {
    containerClassName?: string;
    caption?: string;
}) {
    return (
        <div
            data-slot="table-container"
            tabIndex={0}
            role="region"
            aria-label={caption ?? 'Data table'}
            className={cn(
                'relative w-full overflow-x-auto rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                containerClassName,
            )}
        >
            <table
                data-slot="table"
                className={cn(
                    'w-full border-separate border-spacing-0 caption-bottom text-sm',
                    className,
                )}
                {...props}
            />
        </div>
    );
}

function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
    return (
        <thead
            data-slot="table-header"
            className={cn(
                'sticky top-0 z-10 bg-slate-50/90 backdrop-blur-sm [&_tr]:border-b dark:bg-slate-900/90',
                className,
            )}
            {...props}
        />
    );
}

function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) {
    return (
        <tbody
            data-slot="table-body"
            className={cn('[&_tr:last-child_td]:border-b-0', className)}
            {...props}
        />
    );
}

function TableFooter({ className, ...props }: React.ComponentProps<'tfoot'>) {
    return (
        <tfoot
            data-slot="table-footer"
            className={cn(
                'bg-muted/50 border-t font-medium [&>tr]:last:border-b-0',
                className,
            )}
            {...props}
        />
    );
}

function TableRow({ className, ...props }: React.ComponentProps<'tr'>) {
    return (
        <tr
            data-slot="table-row"
            className={cn(
                'transition-colors hover:bg-slate-50/70 data-[state=selected]:bg-muted dark:hover:bg-white/5',
                className,
            )}
            {...props}
        />
    );
}

function TableHead({ className, ...props }: React.ComponentProps<'th'>) {
    return (
        <th
            data-slot="table-head"
            className={cn(
                'h-9 border-b border-border/80 px-3 text-left align-middle text-[11px] font-semibold tracking-wider text-muted-foreground uppercase whitespace-nowrap [&:has([role=checkbox])]:pr-0',
                className,
            )}
            {...props}
        />
    );
}

function TableCell({ className, ...props }: React.ComponentProps<'td'>) {
    return (
        <td
            data-slot="table-cell"
            className={cn(
                'border-b border-border/50 px-3 py-2.5 align-middle text-[13px] [&:has([role=checkbox])]:pr-0',
                className,
            )}
            {...props}
        />
    );
}

function TableCaption({
    className,
    ...props
}: React.ComponentProps<'caption'>) {
    return (
        <caption
            data-slot="table-caption"
            className={cn('text-muted-foreground mt-3 text-xs', className)}
            {...props}
        />
    );
}

export {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
};
