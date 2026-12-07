"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Cookie,
  Download,
  Edit3,
  Eye,
  FileText,
  FolderOpen,
  Globe,
  Loader2,
  Lock,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { AppLayout } from "@/components/layout/AppLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { api, getApiErrorMessage } from "@/lib/api";
import { formatFileSize, formatShortDate, getFileExtension } from "@/lib/formatters";
import type { ApiSuccess, Note, Pagination } from "@/types";

export default function MyUploadsPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "private">("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchMyNotes = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, limit: 12 };
      if (statusFilter !== "all") params.status = statusFilter;

      const res = await api.get<ApiSuccess<{ notes: Note[]; pagination: Pagination }>>(
        "/notes/my-uploads",
        { params }
      );
      setNotes(res.data.data.notes);
      setPagination(res.data.data.pagination);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to load your uploads"));
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (!active) return;
      await fetchMyNotes();
    };
    void run();
    return () => {
      active = false;
    };
  }, [fetchMyNotes]);

  const confirmDelete = async () => {
    if (!noteToDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/notes/${noteToDelete._id}`);
      toast.success("Note deleted");
      setNotes((prev) => prev.filter((n) => n._id !== noteToDelete._id));
      setPagination((prev) => ({ ...prev, total: Math.max(0, prev.total - 1) }));
      setNoteToDelete(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete note"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppLayout requireAuth>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">My Uploads</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage your published and private study notes.
            </p>
          </div>

          <Link href="/upload">
            <Button size="sm" className="gap-1.5">
              <Plus className="size-4" />
              Upload Note
            </Button>
          </Link>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "published", "private"] as const).map((status) => (
            <Button
              key={status}
              type="button"
              size="sm"
              variant={statusFilter === status ? "default" : "outline"}
              onClick={() => {
                setStatusFilter(status);
                setPage(1);
              }}
              className="capitalize"
            >
              {status}
            </Button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        ) : notes.length === 0 ? (
          <Card className="border-dashed border-border">
            <CardContent className="flex flex-col items-center justify-center py-14 text-center">
              <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <FolderOpen className="size-5" />
              </div>
              <h2 className="text-base font-semibold text-foreground">No uploaded notes yet</h2>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Upload your first study guide or lecture notes to help your peers.
              </p>
              <Link href="/upload" className="mt-4">
                <Button size="sm" className="gap-1.5">
                  <Plus className="size-4" />
                  Upload Note
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {notes.map((note) => {
              const ext = getFileExtension(note.file.fileName || note.file.originalName).toUpperCase();
              return (
                <Card key={note._id} className="border-border">
                  <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary">{note.subject}</Badge>
                        <Badge
                          variant={note.status === "published" ? "outline" : "secondary"}
                          className="gap-1 capitalize"
                        >
                          {note.status === "published" ? (
                            <Globe className="size-3 text-primary" />
                          ) : (
                            <Lock className="size-3" />
                          )}
                          {note.status}
                        </Badge>
                        <span className="inline-flex items-center gap-1 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">
                          <FileText className="size-3" />
                          {ext} • {formatFileSize(note.file.size)}
                        </span>
                      </div>

                      <Link
                        href={`/notes/${note._id}`}
                        className="block truncate text-base font-bold text-foreground hover:text-primary"
                      >
                        {note.title}
                      </Link>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Star className="size-3.5 fill-amber-400 text-amber-500" />
                          {note.ratingCount > 0
                            ? `${note.ratingAverage.toFixed(1)} (${note.ratingCount})`
                            : "No ratings"}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Download className="size-3.5" />
                          {note.downloadCount}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-chocolate">
                          <Cookie className="size-3.5" />
                          {note.chocolateCount}
                        </span>
                        <span>Uploaded {formatShortDate(note.createdAt)}</span>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Link href={`/notes/${note._id}`}>
                        <Button variant="outline" size="sm" className="gap-1.5">
                          <Eye className="size-3.5" />
                          View
                        </Button>
                      </Link>
                      <Link href={`/notes/${note._id}/edit`}>
                        <Button variant="outline" size="sm" className="gap-1.5">
                          <Edit3 className="size-3.5" />
                          Edit
                        </Button>
                      </Link>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="gap-1.5"
                        onClick={() => setNoteToDelete(note)}
                      >
                        <Trash2 className="size-3.5" />
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {!loading && pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="size-4" />
              Previous
            </Button>
            <span className="px-2 text-sm text-foreground">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            >
              Next
              <ChevronRight className="size-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={noteToDelete !== null} onOpenChange={(open) => !open && setNoteToDelete(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete uploaded note?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &ldquo;{noteToDelete?.title}&rdquo;? This permanently
              removes the file and its reviews.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setNoteToDelete(null)}>
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={confirmDelete} disabled={deleting}>
              {deleting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete Note"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
