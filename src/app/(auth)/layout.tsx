export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <main className="flex min-h-dvh items-start justify-center px-4 py-10">
            {children}
        </main>
    );
}