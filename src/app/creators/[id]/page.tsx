"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Calendar,
  Cookie,
  Download,
  FileText,
  GraduationCap,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { AppLayout } from "@/components/layout/AppLayout";
import { NoteCard } from "@/components/notes/NoteCard";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api, getApiErrorMessage } from "@/lib/api";
import { formatShortDate } from "@/lib/formatters";
import type { ApiSuccess, Note, User } from "@/types";

interface CreatorResponse {
  creator: User;
  notes: Note[];
  stats: {
    totalNotes: number;
    totalDownloads: number;
    totalChocolates: number;
  };
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export default function CreatorProfilePage() {
  const params = useParams<{ id: string }>();
  const creatorId = params.id;

  const [data, setData] = useState<CreatorResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!creatorId) return;
    let active = true;

    api
      .get<ApiSuccess<CreatorResponse>>(`/creators/${creatorId}`)
      .then((res) => {
        if (active) setData(res.data.data);
      })
      .catch((error) => {
        if (active) {
          toast.error(getApiErrorMessage(error, "Failed to load creator profile"));
          setData(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [creatorId]);

  return (
    <AppLayout>
      <div className="space-y-6">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to Explore
        </Link>

        {loading ? (
          <div className="space-y-6">
            <Skeleton className="h-44 w-full rounded-xl" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-52 rounded-xl" />
              <Skeleton className="h-52 rounded-xl" />
              <Skeleton className="h-52 rounded-xl" />
            </div>
          </div>
        ) : !data ? (
          <Card className="mx-auto max-w-lg py-12 text-center">
            <CardContent className="space-y-3">
              <BookOpen className="mx-auto size-10 text-muted-foreground" />
              <h2 className="text-lg font-semibold text-foreground">Creator not found</h2>
              <Link href="/explore">
                <Button variant="outline" size="sm">
                  Browse Notes
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card className="border-border">
              <CardContent className="flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <Avatar className="size-16 border border-border">
                    <AvatarFallback className="bg-primary/10 text-lg font-bold text-primary">
                      {getInitials(data.creator.name)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-2xl font-bold text-foreground">{data.creator.name}</h1>
                      <Badge variant="secondary" className="gap-1 capitalize">
                        {data.creator.designation === "teacher" ? (
                          <UserCheck className="size-3.5" />
                        ) : (
                          <GraduationCap className="size-3.5" />
                        )}
                        {data.creator.designation}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      {data.creator.college && (
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="size-3.5" />
                          {data.creator.college}
                        </span>
                      )}
                      {data.creator.department && <span>{data.creator.department}</span>}
                      {data.creator.course && <span>• {data.creator.course}</span>}
                      {data.creator.year && <span>• {data.creator.year}</span>}
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="size-3.5" />
                        Joined {formatShortDate(data.creator.createdAt)}
                      </span>
                    </div>

                    {data.creator.bio && (
                      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                        {data.creator.bio}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 border-t border-border pt-4 md:border-t-0 md:pt-0">
                  <div className="rounded-lg bg-muted/50 px-4 py-2.5 text-center">
                    <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                      <FileText className="size-3.5 text-primary" />
                      Notes
                    </div>
                    <p className="mt-1 text-lg font-bold text-foreground">
                      {data.stats.totalNotes}
                    </p>
                  </div>

                  <div className="rounded-lg bg-muted/50 px-4 py-2.5 text-center">
                    <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                      <Download className="size-3.5 text-primary" />
                      Downloads
                    </div>
                    <p className="mt-1 text-lg font-bold text-foreground">
                      {data.stats.totalDownloads}
                    </p>
                  </div>

                  <div className="rounded-lg border border-chocolate-border bg-chocolate-soft/60 px-4 py-2.5 text-center">
                    <div className="flex items-center justify-center gap-1 text-xs text-chocolate">
                      <Cookie className="size-3.5" />
                      Chocolates
                    </div>
                    <p className="mt-1 text-lg font-bold text-chocolate">
                      {data.stats.totalChocolates}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <section className="space-y-4">
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                Published Notes ({data.notes.length})
              </h2>

              {data.notes.length === 0 ? (
                <Card className="border-dashed border-border">
                  <CardContent className="py-12 text-center text-sm text-muted-foreground">
                    This creator has not published any notes yet.
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {data.notes.map((note) => (
                    <NoteCard key={note._id} note={note} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </AppLayout>
  );
}
