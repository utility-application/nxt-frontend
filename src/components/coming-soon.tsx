export function ComingSoon({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <div className="px-5 pt-[calc(1.5rem+env(safe-area-inset-top))]">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="mt-2 text-muted">{children}</p>
        </div>
    );
}