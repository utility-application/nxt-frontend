export function HomeSkeleton() {
    return (
        <div aria-busy="true" className="animate-pulse">
            <div className="h-72 rounded-b-[2rem] bg-burgundy/90" />
            <div className="mx-4 mt-4 h-64 rounded-2xl bg-soft/60" />
        </div>
    );
}