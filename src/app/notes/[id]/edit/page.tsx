"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { toast } from "sonner";
import { AppLayout } from "@/components/layout/AppLayout";
import { NoteForm } from "@/components/notes/NoteForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { api, getApiErrorMessage } from "@/lib/api";
import type { ApiSuccess, Note } from "@/types";

export default function EditNotePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const noteId = params.id;

  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!noteId) return;
    let active = true;

    api
      .get<ApiSuccess<{ note: Note }>>(`/notes/${noteId}`)
      .then((res) => {
        if (!active) return;
        setNote(res.data.data.note);
      })
      .catch((error) => {
        if (!active) return;
        toast.error(getApiErrorMessage(error, "Unable to load note"));
        setNote(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [noteId]);

  const isOwner = Boolean(user && note && user._id === note.uploadedBy?._id);

  return (
    <AppLayout requireAuth>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <Link
            href={note ? `/notes/${note._id}` : "/my-uploads"}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-96 w-full rounded-xl" />
          </div>
        ) : !note ? (
          <Card>
            <CardContent className="py-10 text-center">
              <p className="text-sm text-muted-foreground">Note not found.</p>
            </CardContent>
          </Card>
        ) : !isOwner ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
              <Lock className="size-8 text-muted-foreground" />
              <p className="text-sm font-medium text-foreground">
                Only the note owner can edit this study note.
              </p>
              <Button variant="outline" size="sm" onClick={() => router.push(`/notes/${note._id}`)}>
                Return to Note
              </Button>
            </CardContent>
          </Card>
        ) : (
          <NoteForm
            mode="edit"
            initialNote={note}
            onSuccess={(updated) => router.push(`/notes/${updated._id}`)}
          />
        )}
      </div>
    </AppLayout>
  );
}
