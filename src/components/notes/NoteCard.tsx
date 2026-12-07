"use client";

import React from "react";
import Link from "next/link";
import { Cookie, Download, FileText, GraduationCap, Star, UserCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { getFileExtension } from "@/lib/formatters";
import type { Note } from "@/types";

export function NoteCard({ note }: { note: Note }) {
  const ext = getFileExtension(note.file.fileName || note.file.originalName).toUpperCase();
  const isTeacher = note.uploadedBy?.designation === "teacher";

  return (
    <Link href={`/notes/${note._id}`} className="group block h-full">
      <Card className="flex h-full flex-col justify-between border-border bg-card transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
        <CardHeader className="space-y-2.5 pb-2">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="secondary" className="max-w-[70%] truncate font-medium">
              {note.subject}
            </Badge>
            <span className="inline-flex items-center gap-1 rounded-md border border-border bg-muted px-2 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground">
              <FileText className="size-3" />
              {ext}
            </span>
          </div>

          <h3 className="line-clamp-2 text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
            {note.title}
          </h3>
        </CardHeader>

        <CardContent className="space-y-3 pb-3">
          {note.description ? (
            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {note.description}
            </p>
          ) : (
            <p className="text-xs italic text-muted-foreground">No description provided.</p>
          )}

          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            {note.department && (
              <span className="rounded bg-muted px-1.5 py-0.5 text-[11px]">{note.department}</span>
            )}
            {note.semester && (
              <span className="rounded bg-muted px-1.5 py-0.5 text-[11px]">{note.semester}</span>
            )}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
              {isTeacher ? (
                <UserCheck className="size-3.5 text-primary" />
              ) : (
                <GraduationCap className="size-3.5 text-primary" />
              )}
              <span className="truncate">{note.uploadedBy?.name ?? "Unknown"}</span>
            </span>
            <Badge variant="outline" className="h-4 px-1.5 text-[10px] capitalize">
              {note.uploadedBy?.designation ?? "student"}
            </Badge>
          </div>
        </CardContent>

        <CardFooter className="flex items-center justify-between border-t border-border/70 pt-3 text-xs">
          <div className="flex items-center gap-3 text-muted-foreground">
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <Star className="size-3.5 fill-amber-400 text-amber-500" />
              {note.ratingCount > 0 ? note.ratingAverage.toFixed(1) : "New"}
              {note.ratingCount > 0 && (
                <span className="text-muted-foreground">({note.ratingCount})</span>
              )}
            </span>

            <span className="inline-flex items-center gap-1">
              <Download className="size-3.5" />
              {note.downloadCount}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full border border-chocolate-border bg-chocolate-soft px-2 py-0.5 font-semibold text-chocolate">
            <Cookie className="size-3" />
            {note.chocolateCount}
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}
