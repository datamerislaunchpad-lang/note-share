"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Cookie,
  FileText,
  Info,
  Star,
  Upload,
  Users,
} from "lucide-react";
import { NoteCard } from "@/components/notes/NoteCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type { ApiSuccess, Note } from "@/types";

interface PlatformStats {
  totalNotes: number;
  totalUsers: number;
  totalChocolates: number;
}

const HOW_IT_WORKS_STEPS = [
  {
    step: "1",
    title: "Upload or Explore Notes",
    description:
      "Students and teachers share PDFs, slides, and concise exam sheets searchable by subject, course, and semester.",
    icon: Upload,
  },
  {
    step: "2",
    title: "Rate & Review Quality",
    description:
      "Preview notes inline, download study guides, and leave 1–5 star reviews so the best resources rise to the top.",
    icon: Star,
  },
  {
    step: "3",
    title: "Thank Creators with Chocolates",
    description:
      "Send 1 to 10 chocolates (Rs 10 each) via simulated DemoPay UPI to celebrate helpful classmates and faculty.",
    icon: Cookie,
    isChocolate: true,
  },
] as const;

export default function LandingPage() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [latestNotes, setLatestNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    Promise.all([
      api.get<ApiSuccess<PlatformStats>>("/stats"),
      api.get<ApiSuccess<{ notes: Note[] }>>("/notes", {
        params: { sort: "newest", limit: 6 },
      }),
    ])
      .then(([statsRes, notesRes]) => {
        if (!active) return;
        setStats(statsRes.data.data);
        setLatestNotes(notesRes.data.data.notes);
      })
      .catch(() => {
        // Keep landing page resilient if backend is unreachable
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
              <BookOpen className="size-5" />
            </div>
            <span className="text-base font-bold tracking-tight text-foreground">
              Notes & Chocolates
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link href="/explore">
              <Button variant="ghost" size="sm" className="gap-1.5">
                <Compass className="size-4" />
                <span className="hidden sm:inline">Explore</span>
              </Button>
            </Link>

            {!authLoading && user ? (
              <Link href="/dashboard">
                <Button size="sm">Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="outline" size="sm">
                    Sign in
                  </Button>
                </Link>
                <Link href="/register" className="hidden sm:inline-flex">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="border-b border-border bg-gradient-to-b from-indigo-50/70 via-background to-background px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-4xl space-y-6 text-center">
            <Badge variant="secondary" className="gap-1.5 px-3 py-1 text-xs font-semibold">
              <Cookie className="size-3.5 text-chocolate" />
              Built for College Students & Teachers
            </Badge>

            <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Share notes.{" "}
              <span className="text-chocolate">Earn chocolates.</span>
            </h1>

            <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Discover peer-reviewed lecture notes, exam cheat sheets, and study guides across
              departments—and thank helpful creators with simulated chocolates.
            </p>

            <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
              <Link href="/explore" className="w-full sm:w-auto">
                <Button size="lg" className="w-full gap-2 px-6 sm:w-auto">
                  <Compass className="size-4" />
                  Explore Notes
                </Button>
              </Link>
              <Link href={user ? "/upload" : "/register"} className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full gap-2 px-6 sm:w-auto">
                  <Upload className="size-4" />
                  {user ? "Upload a Note" : "Join Free"}
                </Button>
              </Link>
            </div>

            {/* Simulated Payment Notice */}
            <div className="mx-auto inline-flex max-w-xl items-center gap-2 rounded-xl border border-chocolate-border bg-chocolate-soft/70 px-4 py-2 text-xs text-chocolate">
              <Info className="size-4 shrink-0" />
              <span>
                <strong>Demo Notice:</strong> All &ldquo;Buy Me a Chocolate&rdquo; payments (Rs 10
                each) are 100% simulated via DemoPay UPI. No real money is ever charged.
              </span>
            </div>
          </div>

          {/* Community Stats */}
          <div className="mx-auto mt-12 grid max-w-3xl gap-4 sm:grid-cols-3">
            <Card className="border-border bg-card/90 text-center">
              <CardContent className="p-5">
                <div className="mx-auto mb-2 flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <FileText className="size-4" />
                </div>
                {loading ? (
                  <Skeleton className="mx-auto h-7 w-16" />
                ) : (
                  <p className="text-2xl font-bold text-foreground">
                    {stats?.totalNotes ?? 0}
                  </p>
                )}
                <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                  Published Notes
                </p>
              </CardContent>
            </Card>

            <Card className="border-border bg-card/90 text-center">
              <CardContent className="p-5">
                <div className="mx-auto mb-2 flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Users className="size-4" />
                </div>
                {loading ? (
                  <Skeleton className="mx-auto h-7 w-16" />
                ) : (
                  <p className="text-2xl font-bold text-foreground">
                    {stats?.totalUsers ?? 0}
                  </p>
                )}
                <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                  Students & Teachers
                </p>
              </CardContent>
            </Card>

            <Card className="border-chocolate-border bg-chocolate-soft/40 text-center">
              <CardContent className="p-5">
                <div className="mx-auto mb-2 flex size-9 items-center justify-center rounded-lg bg-chocolate-soft text-chocolate">
                  <Cookie className="size-4" />
                </div>
                {loading ? (
                  <Skeleton className="mx-auto h-7 w-16" />
                ) : (
                  <p className="text-2xl font-bold text-chocolate">
                    {stats?.totalChocolates ?? 0}
                  </p>
                )}
                <p className="mt-0.5 text-xs font-medium text-chocolate/80">
                  Chocolates Gifted
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* How It Works */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              How It Works
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Three simple steps to share knowledge and appreciate great notes.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon;
              const isChoc = "isChocolate" in item && item.isChocolate;
              return (
                <Card key={item.step} className="border-border bg-card">
                  <CardContent className="space-y-3 p-6">
                    <div className="flex items-center justify-between">
                      <div
                        className={
                          isChoc
                            ? "flex size-10 items-center justify-center rounded-xl bg-chocolate-soft text-chocolate"
                            : "flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"
                        }
                      >
                        <Icon className="size-5" />
                      </div>
                      <span className="font-mono text-xs font-bold text-muted-foreground">
                        STEP 0{item.step}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-foreground">{item.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Latest Notes */}
        <section className="border-t border-border bg-muted/20 px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Latest Study Notes
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Recently shared materials from students and faculty.
                </p>
              </div>
              <Link href="/explore">
                <Button variant="outline" size="sm" className="gap-1.5">
                  View all notes
                  <ArrowRight className="size-4" />
                </Button>
              </Link>
            </div>

            {loading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-52 rounded-xl" />
                ))}
              </div>
            ) : latestNotes.length === 0 ? (
              <Card className="border-dashed border-border">
                <CardContent className="py-12 text-center text-sm text-muted-foreground">
                  No notes published yet. Start the library by uploading your first study guide!
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {latestNotes.map((note) => (
                  <NoteCard key={note._id} note={note} />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-bold text-foreground">
              <BookOpen className="size-4 text-primary" />
              <span>Notes & Chocolates</span>
            </div>
            <p className="text-xs text-muted-foreground">
              College notes sharing platform • Chocolate payments are simulated (Rs 10/chocolate, no real money).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-muted-foreground">
            <Link href="/explore" className="hover:text-foreground">
              Explore
            </Link>
            <Link href="/upload" className="hover:text-foreground">
              Upload
            </Link>
            <Link href="/login" className="hover:text-foreground">
              Sign in
            </Link>
            <Link href="/register" className="hover:text-foreground">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
