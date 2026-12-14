import * as React from 'react';
import { cn } from '@/lib/utils';

function Switch({
    checked,
    defaultChecked = false,
    onCheckedChange,
    disabled = false,
    className,
    id,
    'aria-label': ariaLabel,
    ...props
}: Omit<React.ComponentProps<'button'>, 'onChange'> & {
    checked?: boolean;
    defaultChecked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
}) {
    const [internalChecked, setInternalChecked] = React.useState(defaultChecked);
    const isChecked = checked ?? internalChecked;

    const toggle = () => {
        if (disabled) return;
        const next = !isChecked;
        if (checked === undefined) {
            setInternalChecked(next);
        }
        onCheckedChange?.(next);
    };

    return (
        <button
            id={id}
            type="button"
            role="switch"
            aria-checked={isChecked}
            aria-label={ariaLabel}
            disabled={disabled}
            data-state={isChecked ? 'checked' : 'unchecked'}
            onClick={toggle}
            className={cn(
                'peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
                isChecked ? 'bg-emerald-600' : 'bg-slate-200 dark:bg-slate-700',
                className,
            )}
            {...props}
        >
            <span
                className={cn(
                    'pointer-events-none block size-4 rounded-full bg-white shadow-sm ring-0 transition-transform',
                    isChecked ? 'translate-x-4' : 'translate-x-0',
                )}
            />
        </button>
    );
}

export { Switch };
