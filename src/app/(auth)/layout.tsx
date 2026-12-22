import ThemeToggle from "@/components/ThemeToggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="fixed top-4 right-4">
        <ThemeToggle className="border border-line bg-surface text-fg hover:bg-soft" />
      </div>
      <main id="main" className="flex min-h-dvh items-start justify-center px-4 py-10">
        {children}
      </main>
    </>
  );
}
