"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import { useLearnerSummary, usePublishedCourses } from "@/hooks/useLearner";
import { pillarOf } from "@/lib/civic";
import { Dial, Kbd } from "@/components/app/kit";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Award,
  FilePlus,
  Fellowship,
  CoursesNav,
  ChevronDown,
  HomeNav,
  KeyRound,
  Landmark,
  LogOut,
  ArrowRight,
  Loader2,
  Search,
  Stamp,
  Trash2,
  User,
  Flag,
  Verified,
} from "@/components/icons";

const HOME = [{ to: "/dashboard", label: "Home", icon: HomeNav }];
const LEARN = [
  { to: "/courses", label: "Courses", icon: CoursesNav },
  { to: "/certificates", label: "Certificates", icon: Award, count: "certs" },
];
const CONTRIBUTE = [{ to: "/create", label: "Create a course", icon: FilePlus }];
const MAIN = [...HOME, ...LEARN, ...CONTRIBUTE];
const STEWARD = [
  { to: "/admin/courses", label: "Manage courses", icon: Landmark },
  { to: "/steward", label: "Review queue", icon: Stamp, count: "pending" },
  { to: "/admin/access", label: "Access control", icon: KeyRound },
  { to: "/moderation", label: "Reported posts", icon: Flag, count: "reports" },
  { to: "/admin/fellowship", label: "Fellowship applications", icon: Fellowship },
];

export const initials = (name) =>
  (name || "")
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase() || "L";

function usePendingCount(enabled) {
  const { data = [] } = useQuery({
    queryKey: ["pendingCourses"],
    enabled,
    queryFn: async () =>
      (await api.entities.Course.filter({ status: "pending_review" }, { sort: "-created_date", limit: 50 }))
        .items,
  });
  return data.length;
}

function useCloseOnNavigate() {
  const { setOpenMobile, isMobile } = useSidebar();
  return () => isMobile && setOpenMobile(false);
}

function NavItems({ items, counts = {} }) {
  const pathname = usePathname();
  const close = useCloseOnNavigate();
  return (
    <SidebarMenu className="gap-1">
      {items.map((it) => {
        const active =
          it.to === "/steward"
            ? pathname === "/steward" || pathname.startsWith("/steward/")
            : pathname.startsWith(it.to);
        const count = counts[it.count];
        return (
          <SidebarMenuItem key={it.to}>
            <SidebarMenuButton asChild isActive={active} tooltip={it.label}>
              <Link href={it.to} onClick={close}>
                <it.icon />
                <span>{it.label}</span>
              </Link>
            </SidebarMenuButton>
            {!!count && (
              <SidebarMenuBadge
                className={
                  it.count === "reports"
                    ? "bg-destructive/10 text-destructive"
                    : it.count === "pending"
                      ? "bg-primary/15 text-brand"
                      : "font-normal text-muted-foreground"
                }
              >
                {count}
              </SidebarMenuBadge>
            )}
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}

function CourseItem({ enrollment, course }) {
  const pathname = usePathname();
  const close = useCloseOnNavigate();
  const total = enrollment.lesson_count;
  const done = enrollment.completed_lesson_ids?.length || 0;
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={pathname.startsWith(`/courses/${course.id}`)}
        tooltip={`${course.title} · ${done}/${total}`}
      >
        <Link href={`/courses/${course.id}/learn`} onClick={close}>
          <Dial done={done} total={total} />
          <span>{course.title}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function InProgress() {
  const { inProgress, byId } = useLearnerSummary();
  if (!inProgress.length) return null;
  return (
    <SidebarGroup>
      <SidebarGroupLabel>In progress</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu className="gap-1">
          {inProgress.slice(0, 5).map((e) => (
            <CourseItem key={e.id} enrollment={e} course={byId[e.course_id]} />
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

// Sidebar promo card: the learner's next step, so the rail always points somewhere useful.
function PromoCard() {
  const { checklist, checklistDone } = useLearnerSummary();
  const close = useCloseOnNavigate();
  const next = checklist.find((c) => !c.done);
  const card = next
    ? { title: next.label, meta: `Getting started · ${checklistDone}/${checklist.length}`, href: next.href }
    : { title: "Share what you know", meta: "Create a course", href: "/create" };
  return (
    <Link
      href={card.href}
      onClick={close}
      className="group relative flex items-center gap-3 overflow-hidden rounded-xs bg-brand p-4 text-brand-foreground"
    >
      <span
        aria-hidden
        className="absolute -left-6 -top-6 size-20 rotate-12 rounded-xs bg-[hsl(var(--mint))] opacity-90"
      />
      <span className="relative ml-12 grid min-w-0 flex-1 gap-1">
        <span className="text-sm font-semibold leading-snug">{card.title}</span>
        <span className="truncate text-xs text-brand-foreground/70">{card.meta}</span>
      </span>
      <ArrowRight className="relative size-5 shrink-0 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

function CategoryNav() {
  const pathname = usePathname();
  const close = useCloseOnNavigate();
  const items = [
    { href: "/dashboard", label: "For you", icon: HomeNav, active: pathname === "/dashboard" },
    { href: "/courses", label: "All courses", icon: CoursesNav, active: pathname === "/courses" },
  ];
  return (
    <SidebarMenu className="gap-1">
      {items.map((it) => (
        <SidebarMenuItem key={it.href}>
          <SidebarMenuButton asChild isActive={it.active} tooltip={it.label}>
            <Link href={it.href} onClick={close}>
              <it.icon />
              <span>{it.label}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

export function DeleteAccountDialog({ open, onOpenChange }) {
  const { logout } = useAuth();
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const remove = async (e) => {
    e.preventDefault(); // keep the dialog open until the request finishes
    setDeleting(true);
    try {
      await api.deleteMe();
    } catch (err) {
      setDeleting(false);
      toast.error(err.message || "We couldn't delete your account. Try again.");
      return;
    }
    // logout() redirects home. The Clerk session is already gone, so it may fail; leave either way.
    await logout().catch(() => router.replace("/"));
  };
  return (
    <AlertDialog open={open} onOpenChange={(o) => !deleting && onOpenChange(o)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete your account?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently removes your profile, course progress, quiz results, ratings and certificates.
            Certificate links you have shared will stop verifying. Your discussion posts will show as removed.
            This can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="rounded-xs" disabled={deleting}>
            Keep my account
          </AlertDialogCancel>
          <AlertDialogAction
            className="rounded-xs bg-destructive text-white hover:bg-destructive/90"
            disabled={deleting}
            onClick={remove}
          >
            {deleting && <Loader2 className="animate-spin" />}
            {deleting ? "Deleting…" : "Delete account"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function UserMenu() {
  const { user, logout, isAuthenticated, isLoadingAuth } = useAuth();
  const { user: clerkUser } = useUser();
  const photo = clerkUser?.hasImage && (
    <AvatarImage src={clerkUser.imageUrl} alt="" className="object-cover" />
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  if (isLoadingAuth) return <Skeleton className="size-8 rounded-full" />;
  if (!isAuthenticated) {
    return (
      <div className="flex gap-2">
        <Button asChild size="sm" variant="outline">
          <Link href="/login">Sign in</Link>
        </Button>
        <Button asChild size="sm">
          <Link href="/register">Create account</Link>
        </Button>
      </div>
    );
  }
  const full = user?.role === "admin" || user?.access_level === "full";
  const role = user?.role === "admin" ? "Steward" : full ? "Full access" : "Basic access";
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          className="flex items-center gap-1 rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          aria-label="Account menu"
        >
          <Avatar className="size-8">
            {photo}
            <AvatarFallback className="bg-brand text-xs font-medium text-brand-foreground">
              {initials(user?.full_name)}
            </AvatarFallback>
          </Avatar>
          <ChevronDown className="size-4 opacity-60" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={8} className="w-64 max-w-[calc(100vw-2rem)]">
          <DropdownMenuLabel className="flex items-center gap-3 font-normal">
            <Avatar className="size-9">
              {photo}
              <AvatarFallback className="bg-brand text-xs font-medium text-brand-foreground">
                {initials(user?.full_name)}
              </AvatarFallback>
            </Avatar>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-sm font-medium">{user?.full_name || "Learner"}</span>
              <span className="truncate text-xs text-muted-foreground">{user?.email}</span>
              <Badge variant="brand" className="mt-1 rounded-xs">
                {role}
              </Badge>
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/profile">
              <User /> Edit profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/verify">
              <Verified /> Verify a certificate
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => logout()}>
            <LogOut /> Log out
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onSelect={() => setConfirmDelete(true)}
          >
            <Trash2 /> Delete account
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <DeleteAccountDialog open={confirmDelete} onOpenChange={setConfirmDelete} />
    </>
  );
}

function SearchCommand({ isAdmin }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { data: courses = [] } = usePublishedCourses();
  useEffect(() => {
    const onKey = (e) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const go = (href) => {
    setOpen(false);
    router.push(href);
  };
  const pages = [...MAIN, ...(isAdmin ? STEWARD : [])];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search courses and pages"
        className="flex size-10 items-center justify-center gap-2.5 rounded-xs border bg-muted text-sm text-muted-foreground transition-colors hover:border-input hover:bg-background md:w-full md:max-w-xl md:justify-start md:px-3"
      >
        <Search className="size-4 shrink-0" />
        <span className="hidden flex-1 truncate text-left md:inline">Search courses, topics and more</span>
        <Kbd className="hidden md:inline-flex">⌘K</Kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search courses and pages…" />
        <CommandList className="max-h-[min(60vh,420px)]">
          <CommandEmpty>No matches. Try a topic like “royalties” or “RTI”.</CommandEmpty>
          <CommandGroup heading="Courses">
            {courses.map((c) => (
              <CommandItem
                key={c.id}
                value={`${c.title} ${pillarOf(c.pillar).label}`}
                onSelect={() => go(`/courses/${c.id}`)}
              >
                <span className="truncate">{c.title}</span>
                <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                  {pillarOf(c.pillar).short}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Go to">
            {pages.map((p) => (
              <CommandItem key={p.to} value={p.label} onSelect={() => go(p.to)}>
                <p.icon className="text-muted-foreground" /> {p.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}

function Logo({ className }) {
  return (
    <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full bg-brand", className)}>
      <img
        loading="lazy"
        decoding="async"
        src="/media/logo-square.png"
        alt=""
        width={1080}
        height={1080}
        className="size-[18px] rounded-full object-contain"
      />
    </span>
  );
}

function Brand() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2">
      <Logo className="size-8" />
      <span className="hidden text-15 font-semibold tracking-tight lg:inline">Africa Civic Commons</span>
    </Link>
  );
}

function HeaderLink({ href, icon: Icon, children }) {
  const active = usePathname().startsWith(href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "hidden h-10 items-center gap-2 rounded-xs px-3 text-sm font-medium transition-colors hover:bg-muted md:flex",
        active && "text-brand",
      )}
    >
      <Icon className="size-4" />
      {children}
    </Link>
  );
}

function NavGroup({ label, children, className }) {
  return (
    <SidebarGroup className={className}>
      {label && <SidebarGroupLabel>{label}</SidebarGroupLabel>}
      <SidebarGroupContent>{children}</SidebarGroupContent>
    </SidebarGroup>
  );
}

export default function AppLayout({ children }) {
  const { user, isLoadingAuth, isAuthenticated } = useAuth();
  const isAdmin = user?.role === "admin";
  const pending = usePendingCount(isAdmin);
  const { data: reports = [] } = useQuery({
    queryKey: ["openReports"],
    enabled: isAdmin,
    queryFn: api.discussion.openReports,
  });
  const { certs } = useLearnerSummary();

  return (
    <SidebarProvider className="flex-col" style={{ "--sidebar-width": "17rem" }}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xs focus:bg-background focus:px-3 focus:py-2 focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b bg-background px-4 md:gap-4 md:px-6">
        <SidebarTrigger className="size-8 text-muted-foreground" />
        <Brand />
        <div className="flex flex-1 justify-end md:justify-start md:px-4">
          <SearchCommand isAdmin={isAdmin} />
        </div>
        <nav aria-label="Primary" className="flex items-center gap-1">
          <HeaderLink href="/certificates" icon={Award}>
            Certificates
          </HeaderLink>
          <HeaderLink href="/create" icon={FilePlus}>
            Create
          </HeaderLink>
        </nav>
        {isAuthenticated && (
          <span className="hidden max-w-40 truncate text-sm text-muted-foreground xl:inline">
            {user?.full_name}
          </span>
        )}
        <UserMenu />
      </header>

      <div className="flex flex-1">
        <Sidebar collapsible="offcanvas" className="top-16 h-[calc(100svh-4rem)] border-r-0">
          {isAuthenticated && !isLoadingAuth && (
            <SidebarHeader className="px-4 pb-2 pt-4">
              <PromoCard />
            </SidebarHeader>
          )}
          <SidebarContent className="gap-2 px-2 pb-6">
            <SidebarGroup>
              <SidebarGroupContent>
                <CategoryNav />
              </SidebarGroupContent>
            </SidebarGroup>
            <NavGroup label="You" className="md:hidden">
              <NavItems items={[...LEARN.slice(1), ...CONTRIBUTE]} counts={{ certs: certs.length }} />
            </NavGroup>
            {isAuthenticated && <InProgress />}
            {isAdmin && (
              <NavGroup label="Steward">
                <NavItems items={STEWARD} counts={{ pending, reports: reports.length }} />
              </NavGroup>
            )}
          </SidebarContent>
        </Sidebar>

        <SidebarInset id="main" className="min-h-0 min-w-0 bg-background text-sm">
          {isLoadingAuth ? (
            <div className="space-y-4 px-4 py-6 md:px-6 md:py-8">
              <Skeleton className="h-6 w-56" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          ) : (
            children
          )}
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
