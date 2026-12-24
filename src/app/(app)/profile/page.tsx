import { Suspense } from "react";
import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import ProfileContent from "@/components/ProfileContent";
import Alert from "@/components/ui/Alert";
import Skeleton from "@/components/ui/Skeleton";

export const metadata: Metadata = { title: "Profile" };

const NOTICES = {
  password: "Your password has been changed. Other devices have been signed out.",
  pin: "Your transaction PIN is set. You’ll use it to approve payments.",
};

type SearchParams = Promise<{ updated?: string | string[] }>;

function ProfileSkeleton() {
  return (
    <div aria-busy="true">
      <Skeleton className="mx-auto mt-14 size-28 rounded-full" />
      <Skeleton className="mx-auto mt-4 h-7 w-48" />
      <Skeleton className="mx-auto mt-2 h-5 w-56" />
      <Skeleton className="mt-10 h-48" />
      <Skeleton className="mt-7 h-56" />
    </div>
  );
}

async function Notice({ searchParams }: { searchParams: SearchParams }) {
  const { updated } = await searchParams;
  const message = updated === "password" ? NOTICES.password : updated === "pin" ? NOTICES.pin : null;
  if (!message) return null;
  return (
    <Alert tone="ok" className="mb-4">
      {message}
    </Alert>
  );
}

export default function ProfilePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PageShell>
      <Suspense fallback={null}>
        <Notice searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileContent />
      </Suspense>
    </PageShell>
  );
}
