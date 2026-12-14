import * as React from 'react';
import { cn } from '@/lib/utils';

type TabsContextValue = {
    value: string;
    onValueChange: (value: string) => void;
    variant: 'underline' | 'pill';
};

const TabsContext = React.createContext<TabsContextValue | null>(null);

function useTabsContext() {
    const ctx = React.useContext(TabsContext);
    if (!ctx) {
        throw new Error('Tabs components must be used inside <Tabs>');
    }
    return ctx;
}

function Tabs({
    value: controlledValue,
    defaultValue = '',
    onValueChange,
    variant = 'pill',
    className,
    children,
    ...props
}: React.ComponentProps<'div'> & {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    variant?: 'underline' | 'pill';
}) {
    const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
    const value = controlledValue ?? uncontrolled;

    const handleChange = React.useCallback(
        (next: string) => {
            if (controlledValue === undefined) {
                setUncontrolled(next);
            }
            onValueChange?.(next);
        },
        [controlledValue, onValueChange],
    );

    return (
        <TabsContext.Provider value={{ value, onValueChange: handleChange, variant }}>
            <div data-slot="tabs" className={cn('flex flex-col gap-3', className)} {...props}>
                {children}
            </div>
        </TabsContext.Provider>
    );
}

function TabsList({ className, ...props }: React.ComponentProps<'div'>) {
    const { variant } = useTabsContext();
    return (
        <div
            role="tablist"
            data-slot="tabs-list"
            className={cn(
                variant === 'underline'
                    ? 'inline-flex items-center gap-5 border-b border-border/80'
                    : 'inline-flex w-fit items-center gap-1 rounded-xl border border-border/80 bg-white/60 p-1 backdrop-blur-sm dark:bg-white/5',
                className,
            )}
            {...props}
        />
    );
}

function TabsTrigger({
    value,
    className,
    children,
    ...props
}: React.ComponentProps<'button'> & { value: string }) {
    const ctx = useTabsContext();
    const isActive = ctx.value === value;

    return (
        <button
            type="button"
            role="tab"
            aria-selected={isActive}
            data-state={isActive ? 'active' : 'inactive'}
            onClick={() => ctx.onValueChange(value)}
            className={cn(
                'inline-flex cursor-pointer items-center justify-center gap-1.5 text-sm font-medium whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
                ctx.variant === 'underline'
                    ? cn(
                          '-mb-px border-b-2 px-1 pb-2.5 pt-1 text-[13px]',
                          isActive
                              ? 'border-primary font-semibold text-primary'
                              : 'border-transparent text-muted-foreground hover:text-foreground',
                      )
                    : cn(
                          'h-8 rounded-lg px-3 text-[13px]',
                          isActive
                              ? 'bg-primary text-primary-foreground shadow-xs'
                              : 'text-muted-foreground hover:bg-white/80 hover:text-foreground dark:hover:bg-white/10',
                      ),
                className,
            )}
            {...props}
        >
            {children}
        </button>
    );
}

function TabsContent({
    value,
    className,
    children,
    ...props
}: React.ComponentProps<'div'> & { value: string }) {
    const ctx = useTabsContext();
    if (ctx.value !== value) {
        return null;
    }

    return (
        <div
            role="tabpanel"
            data-slot="tabs-content"
            className={cn('focus-visible:outline-none', className)}
            {...props}
        >
            {children}
        </div>
    );
}

export { Tabs, TabsContent, TabsList, TabsTrigger };
