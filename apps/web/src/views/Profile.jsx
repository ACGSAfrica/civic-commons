"use client";
import React, { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import { useMyCertificates } from "@/hooks/useLearner";
import { LANGUAGES, COUNTRIES, PILLARS } from "@/lib/civic";
import { cn, formatDate } from "@/lib/utils";
import { Page } from "@/components/app/kit";
import { DeleteAccountDialog, initials } from "@/components/app/AppLayout";
import { Flag } from "@/components/Flag";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Upload } from "@/components/icons";

const NO_TOPIC = "none"; // Radix Select can't hold an empty value.

const TABS = [
  ["/profile", "Profile"],
  ["/profile/learning", "Learning"],
  ["/profile/account", "Account"],
];

// Layout for /profile/*: settings rail on the left (Preply, Skillshare), avatar and name on top.
// Each tab is its own route.
export function ProfileShell({ children }) {
  const { user, isLoadingAuth } = useAuth();
  const pathname = usePathname();
  const tab = TABS.find(([href]) => href === pathname) ?? TABS[0];
  return (
    <Page
      crumbs={
        tab[0] === "/profile"
          ? [{ label: "Profile" }]
          : [{ label: "Profile", href: "/profile" }, { label: tab[1] }]
      }
    >
      <div className="grid gap-8 md:grid-cols-[11rem_minmax(0,1fr)]">
        <nav aria-label="Profile sections" className="md:sticky md:top-6 md:self-start">
          <ul className="flex gap-1 overflow-x-auto text-sm md:flex-col">
            {TABS.map(([href, label]) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={href === tab[0] ? "page" : undefined}
                  className={cn(
                    "block whitespace-nowrap rounded-xs px-3 py-2 transition-colors",
                    href === tab[0]
                      ? "bg-brand/10 font-medium text-brand"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="max-w-2xl">
          {isLoadingAuth || !user ? (
            <ProfileSkeleton />
          ) : (
            <>
              <ProfileHeader user={user} />
              <div className="mt-8 border-t pt-8 text-sm">{children}</div>
            </>
          )}
        </div>
      </div>
    </Page>
  );
}

function ProfileSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="flex items-center gap-4">
        <Skeleton className="size-20 rounded-full" />
        <Skeleton className="h-7 w-56" />
      </div>
      <div className="mt-8 space-y-4">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    </div>
  );
}

// Clerk stores the photo, so web and mobile show the same one without an API change.
function ProfileHeader({ user }) {
  const { user: clerkUser } = useUser();
  const { data: certs = [] } = useMyCertificates();
  const fileInput = useRef(null);
  const [busy, setBusy] = useState(false);

  const savePhoto = async (file) => {
    setBusy(true);
    try {
      await clerkUser.setProfileImage({ file });
      await clerkUser.reload();
      toast.success(file ? "Photo updated" : "Photo removed");
    } catch (err) {
      toast.error(err.errors?.[0]?.longMessage || err.message || "We couldn't update your photo. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const onFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // so picking the same file again still fires
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return toast.error("Choose an image under 10 MB.");
    savePhoto(file);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Avatar className="size-20">
          {clerkUser?.hasImage && <AvatarImage src={clerkUser.imageUrl} alt="" className="object-cover" />}
          <AvatarFallback className="bg-brand text-xl font-medium text-brand-foreground">
            {initials(user.full_name)}
          </AvatarFallback>
        </Avatar>
        <div className="flex gap-2">
          {clerkUser?.hasImage && (
            <Button
              variant="ghost"
              size="sm"
              className="rounded-xs text-muted-foreground"
              disabled={busy}
              onClick={() => savePhoto(null)}
            >
              Remove
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            className="rounded-xs"
            disabled={busy || !clerkUser}
            onClick={() => fileInput.current?.click()}
          >
            {busy ? <Loader2 className="animate-spin" /> : <Upload />}
            Change photo
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={onFile}
          />
        </div>
      </div>
      <h1 className="type-title mt-4">{user.full_name || "Learner"}</h1>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
        {user.created_date && <span>Learner since {formatDate(user.created_date, { day: undefined })}</span>}
        {certs.length > 0 && (
          <Badge variant="brand" className="rounded-xs">
            {certs.length} {certs.length === 1 ? "certificate" : "certificates"}
          </Badge>
        )}
      </div>
    </div>
  );
}

function Heading({ title, description }) {
  return (
    <div className="mb-6">
      <h2 className="type-heading">{title}</h2>
      {description && <p className="mt-1 text-muted-foreground">{description}</p>}
    </div>
  );
}

function Field({ id, label, hint, children }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

// One save path for the Profile and Learning tabs.
function useSaveMe() {
  const { refreshUser } = useAuth();
  const [saving, setSaving] = useState(false);
  const save = async (data) => {
    setSaving(true);
    try {
      await api.updateMe(data);
      await refreshUser();
      toast.success("Changes saved");
    } catch (err) {
      toast.error(err.message || "We couldn't save your changes. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };
  return [saving, save];
}

function SaveButton({ saving }) {
  return (
    <Button type="submit" disabled={saving} className="rounded-xs">
      {saving && <Loader2 className="animate-spin" />}
      {saving ? "Saving…" : "Save changes"}
    </Button>
  );
}

export function ProfileDetails() {
  const { user } = useAuth();
  const [name, setName] = useState(user.full_name || "");
  const [saving, save] = useSaveMe();
  const submit = (e) => {
    e.preventDefault();
    if (name.trim().length < 2) return toast.error("Enter your full name.");
    save({ full_name: name.trim() });
  };
  return (
    <form onSubmit={submit} className="space-y-5">
      <Heading title="Profile" description="How you appear across courses and certificates." />
      <Field id="name" label="Full name" hint="Printed on every certificate you earn.">
        <Input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <Field id="email" label="Email" hint="This is the email you sign in with.">
        <Input id="email" value={user.email || ""} disabled />
      </Field>
      <SaveButton saving={saving} />
    </form>
  );
}

export function LearningSettings() {
  const { user } = useAuth();
  const [country, setCountry] = useState(user.country || "");
  const [lang, setLang] = useState(user.preferred_language || "English");
  const [pillar, setPillar] = useState(user.pillar || NO_TOPIC);
  const [saving, save] = useSaveMe();
  const submit = (e) => {
    e.preventDefault();
    save({ country, preferred_language: lang, pillar: pillar === NO_TOPIC ? null : pillar });
  };
  return (
    <form onSubmit={submit} className="space-y-5">
      <Heading title="Learning" description="Shapes which courses we show you first." />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="country" label="Country">
          <Select value={country} onValueChange={setCountry}>
            <SelectTrigger id="country">
              <SelectValue placeholder="Choose a country" />
            </SelectTrigger>
            <SelectContent>
              {COUNTRIES.map((c) => (
                <SelectItem key={c} value={c}>
                  <span className="flex items-center gap-2">
                    <Flag country={c} className="shrink-0" />
                    {c}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field id="language" label="Language">
          <Select value={lang} onValueChange={setLang}>
            <SelectTrigger id="language">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((l) => (
                <SelectItem key={l} value={l}>
                  {l}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <Field id="topic" label="Topic">
        <Select value={pillar} onValueChange={setPillar}>
          <SelectTrigger id="topic">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NO_TOPIC}>No preference</SelectItem>
            {Object.entries(PILLARS).map(([k, p]) => (
              <SelectItem key={k} value={k}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <SaveButton saving={saving} />
    </form>
  );
}

export function AccountSettings() {
  const [confirmDelete, setConfirmDelete] = useState(false);
  return (
    <div>
      <Heading title="Account" />
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xs border p-4">
        <div>
          <p className="font-medium">Delete account</p>
          <p className="text-muted-foreground">Removes your profile, progress and certificates for good.</p>
        </div>
        <Button
          variant="outline"
          className="rounded-xs text-destructive hover:text-destructive"
          onClick={() => setConfirmDelete(true)}
        >
          Delete account
        </Button>
      </div>
      <DeleteAccountDialog open={confirmDelete} onOpenChange={setConfirmDelete} />
    </div>
  );
}
