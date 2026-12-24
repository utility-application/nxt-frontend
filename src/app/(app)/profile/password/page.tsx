import type { Metadata } from "next";
import BackHeader from "@/components/BackHeader";
import PageShell from "@/components/PageShell";
import ChangePasswordForm from "@/components/forms/ChangePasswordForm";

export const metadata: Metadata = { title: "Change password" };

export default function ChangePasswordPage() {
  return (
    <PageShell>
      <BackHeader title="Change password" href="/profile" label="Back to profile" />
      <p className="mt-4 mb-5 text-center text-muted">Use a password you don’t use anywhere else.</p>
      <ChangePasswordForm />
    </PageShell>
  );
}
