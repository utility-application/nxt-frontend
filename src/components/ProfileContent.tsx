import {
  Clock,
  FileText,
  KeyRound,
  LayoutGrid,
  LockKeyhole,
  LogOut,
  Mail,
  Moon,
  Phone,
  Plus,
  UserRound,
} from "lucide-react";
import { logout } from "@/lib/auth-actions";
import { authed } from "@/lib/data";
import { monthYearLabel } from "@/lib/format";
import type { Me } from "@/lib/types";
import BackHeader from "@/components/BackHeader";
import Brand from "@/components/Brand";
import LoadError from "@/components/LoadError";
import RingPattern from "@/components/RingPattern";
import { SettingsButton, SettingsGroup, SettingsItem, SettingsLink } from "@/components/SettingsList";
import ThemeSwitch from "@/components/ThemeSwitch";
import { version } from "../../package.json";

function initialsFor(me: Me) {
  return `${me.first_name.charAt(0)}${me.last_name.charAt(0)}`.toUpperCase();
}

export default async function ProfileContent() {
  const res = await authed<Me>("/api/v1/auth/me/");
  if (!res.ok) return <LoadError className="mt-6">We couldn’t load your profile. Please try again.</LoadError>;

  const me = res.data;
  const fullName = `${me.first_name} ${me.last_name}`.trim();

  return (
    <>
      <BackHeader title="Profile" href="/" label="Back to home" />

      <header className="mt-4 flex flex-col items-center text-center">
        <span className="relative isolate grid size-28 place-items-center overflow-hidden rounded-full bg-brand text-[2.25rem] font-bold text-on-brand shadow-card">
          <RingPattern className="-z-10 -top-10 -right-10 size-40 text-on-brand/[0.12]" />
          {initialsFor(me)}
        </span>
        <p className="mt-4 text-title font-bold">{fullName}</p>
        <p className="mt-0.5 text-muted">{me.email}</p>
        <p className="mt-3 rounded-full bg-brand px-4 py-1.5 text-small font-semibold text-on-brand">
          Member since {monthYearLabel(me.created_at)}
        </p>
      </header>

      <SettingsGroup title="Personal details">
        <SettingsItem icon={UserRound} title="Full name" description={fullName} />
        <SettingsItem icon={Mail} title="Email address" description={me.email} />
        <SettingsItem icon={Phone} title="Phone number" description={me.phone_number || "Not added"} />
      </SettingsGroup>

      <SettingsGroup title="Wallet">
        <SettingsLink
          href="/add-money"
          icon={Plus}
          title="Add money"
          description="Top up your wallet with a card or transfer"
        />
        <SettingsLink
          href="/bills"
          icon={LayoutGrid}
          title="Pay bills"
          description="Airtime, data, electricity and cable TV"
        />
        <SettingsLink
          href="/activity"
          icon={Clock}
          title="Activity"
          description="Every payment and top-up, with receipts"
        />
        <SettingsLink
          href="/profile/statement"
          icon={FileText}
          title="Account statement"
          description="View and download your transaction history"
        />
      </SettingsGroup>

      <SettingsGroup title="Security">
        <SettingsLink
          href="/profile/pin"
          icon={LockKeyhole}
          title={me.has_pin ? "Change transaction PIN" : "Set transaction PIN"}
          description={me.has_pin ? "The 4-digit PIN you use to approve payments" : "You need a PIN before you can pay"}
        />
        <SettingsLink
          href="/profile/password"
          icon={KeyRound}
          title="Change password"
          description="Update the password you use to sign in"
        />
      </SettingsGroup>

      <SettingsGroup title="Preferences">
        <SettingsItem icon={Moon} title="Dark mode" description="Easier on the eyes at night" titleId="dark-mode-label">
          <ThemeSwitch labelledBy="dark-mode-label" />
        </SettingsItem>
      </SettingsGroup>

      <SettingsGroup title="Account">
        <form action={logout}>
          <SettingsButton
            type="submit"
            icon={LogOut}
            title="Log out"
            description="Sign out of Gbam on this device"
            tone="danger"
          />
        </form>
      </SettingsGroup>

      <footer className="mt-10 flex flex-col items-center gap-1.5 pb-4 text-small text-muted">
        <Brand size="sm" />
        Version {version}
      </footer>
    </>
  );
}
