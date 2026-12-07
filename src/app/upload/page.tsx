"use client";

import React from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { NoteForm } from "@/components/notes/NoteForm";

export default function UploadPage() {
  return (
    <AppLayout requireAuth>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Upload Study Notes</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Share lecture summaries, solved papers, or cheat sheets with fellow learners.
          </p>
        </div>

        <NoteForm mode="create" />
      </div>
    </AppLayout>
  );
}
