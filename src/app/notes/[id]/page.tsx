"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Cookie,
  Download,
  Edit3,
  Eye,
  FileText,
  GraduationCap,
  Loader2,
  Lock,
  Star,
  Trash2,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { AppLayout } from "@/components/layout/AppLayout";
import { NoteCard } from "@/components/notes/NoteCard";
import { ReviewForm } from "@/components/notes/ReviewForm";
import { BuyChocolateModal } from "@/components/payments/BuyChocolateModal";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { api, getApiErrorMessage } from "@/lib/api";
import {
  formatFileSize,
  formatShortDate,
  getFileExtension,
  isPreviewableExtension,
} from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { ApiSuccess, Note, Review } from "@/types";

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export default function NoteDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const noteId = params.id;

  const [note, setNote] = useState<Note | null>(null);
  const [relatedNotes, setRelatedNotes] = useState<Note[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [txtPreview, setTxtPreview] = useState<string | null>(null);
  const [txtLoading, setTxtLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

  // Chocolate modal & delete dialog
  const [chocolateOpen, setChocolateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingNote, setDeletingNote] = useState(false);

  useEffect(() => {
    if (!noteId) return;
    let active = true;

    Promise.all([
      api.get<ApiSuccess<{ note: Note; relatedNotes: Note[] }>>(`/notes/${noteId}`),
      api.get<ApiSuccess<{ reviews: Review[] }>>(`/notes/${noteId}/reviews`),
    ])
      .then(([noteRes, reviewsRes]) => {
        if (!active) return;
        const fetchedNote = noteRes.data.data.note;
        setNote(fetchedNote);
        setRelatedNotes(noteRes.data.data.relatedNotes);
        setReviews(reviewsRes.data.data.reviews);
      })
      .catch((error) => {
        if (!active) return;
        toast.error(getApiErrorMessage(error, "Failed to load note details"));
        setNote(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [noteId]);

  const fileExt = useMemo(
    () => (note ? getFileExtension(note.file.fileName || note.file.originalName) : ""),
    [note]
  );

  // Load plain text preview when note is a .txt file
  useEffect(() => {
    if (!note || fileExt !== "txt") {
      return;
    }

    let cancelled = false;
    const loadTxt = async () => {
      await Promise.resolve();
      if (cancelled) return;
      setTxtLoading(true);
      try {
        const res = await api.get<string>(`/notes/${note._id}/preview`, {
          responseType: "text",
        });
        if (!cancelled) setTxtPreview(res.data);
      } catch {
        if (!cancelled) setTxtPreview(null);
      } finally {
        if (!cancelled) setTxtLoading(false);
      }
    };
    void loadTxt();

    return () => {
      cancelled = true;
    };
  }, [note, fileExt]);

  const isOwner = Boolean(user && note && user._id === note.uploadedBy?._id);

  const myReview = useMemo(() => {
    if (!user) return null;
    return reviews.find((r) => r.user?._id === user._id) ?? null;
  }, [reviews, user]);

  const handleDownload = async () => {
    if (!note) return;
    if (!user) {
      toast.info("Please sign in to download study notes");
      router.push(`/login?redirect=${encodeURIComponent(`/notes/${note._id}`)}`);
      return;
    }

    setDownloading(true);
    try {
      const response = await api.get<Blob>(`/notes/${note._id}/download`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(response.data);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = note.file.originalName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);

      setNote((prev) =>
        prev ? { ...prev, downloadCount: prev.downloadCount + 1 } : prev
      );
      toast.success("Download started");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to download file"));
    } finally {
      setDownloading(false);
    }
  };

  const handleBuyChocolateClick = () => {
    if (!user) {
      toast.info("Please sign in to send chocolates to creators");
      router.push(`/login?redirect=${encodeURIComponent(`/notes/${noteId}`)}`);
      return;
    }
    setChocolateOpen(true);
  };

  const handleDeleteNote = async () => {
    if (!note) return;
    setDeletingNote(true);
    try {
      await api.delete(`/notes/${note._id}`);
      toast.success("Note deleted");
      router.push("/explore");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete note"));
      setDeletingNote(false);
    }
  };

  const previewUrl = note ? `/api/notes/${note._id}/preview` : "";
  const canPreview = isPreviewableExtension(fileExt);

  return (
    <AppLayout>
      {loading ? (
        <div className="space-y-6">
          <Skeleton className="h-6 w-32" />
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <Skeleton className="h-44 w-full rounded-xl" />
              <Skeleton className="h-96 w-full rounded-xl" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-52 w-full rounded-xl" />
              <Skeleton className="h-40 w-full rounded-xl" />
            </div>
          </div>
        </div>
      ) : !note ? (
        <Card className="mx-auto max-w-lg py-12 text-center">
          <CardContent className="space-y-4">
            <FileText className="mx-auto size-10 text-muted-foreground" />
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-foreground">Note not found</h2>
              <p className="text-sm text-muted-foreground">
                This study note may have been removed or set to private.
              </p>
            </div>
            <Link href="/explore">
              <Button variant="outline" size="sm" className="gap-1.5">
                <ArrowLeft className="size-4" />
                Back to Explore
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-4" />
              Back to Explore
            </Link>

            {note.status === "private" && (
              <Badge variant="outline" className="gap-1">
                <Lock className="size-3" />
                Private Note
              </Badge>
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left / Main Column */}
            <div className="space-y-6 lg:col-span-2">
              {/* Details Card */}
              <Card className="border-border">
                <CardHeader className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{note.subject}</Badge>
                    {note.department && <Badge variant="outline">{note.department}</Badge>}
                    {note.course && <Badge variant="outline">{note.course}</Badge>}
                    {note.year && <Badge variant="outline">{note.year}</Badge>}
                    {note.semester && <Badge variant="outline">{note.semester}</Badge>}
                  </div>

                  <CardTitle className="text-2xl font-bold leading-tight text-foreground">
                    {note.title}
                  </CardTitle>

                  {note.description && (
                    <CardDescription className="text-sm leading-relaxed text-muted-foreground">
                      {note.description}
                    </CardDescription>
                  )}
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                      <Star className="size-4 fill-amber-400 text-amber-500" />
                      {note.ratingCount > 0
                        ? `${note.ratingAverage.toFixed(1)} (${note.ratingCount} review${note.ratingCount === 1 ? "" : "s"})`
                        : "No ratings yet"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Download className="size-4" />
                      {note.downloadCount} downloads
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-chocolate-border bg-chocolate-soft px-2.5 py-0.5 font-semibold text-chocolate">
                      <Cookie className="size-3.5" />
                      {note.chocolateCount} chocolates
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="size-3.5" />
                      {formatShortDate(note.createdAt)}
                    </span>
                  </div>

                  <Separator />

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted/50 px-3.5 py-2.5 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <FileText className="size-4 shrink-0 text-primary" />
                      <span className="truncate font-medium text-foreground">
                        {note.file.originalName}
                      </span>
                      <Badge variant="outline" className="font-mono text-[10px] uppercase">
                        {fileExt}
                      </Badge>
                    </div>
                    <span className="shrink-0 text-muted-foreground">
                      {formatFileSize(note.file.size)}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* File Preview Card */}
              <Card className="border-border">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                  <div className="flex items-center gap-2">
                    <Eye className="size-4 text-primary" />
                    <CardTitle className="text-base font-semibold">File Preview</CardTitle>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleDownload}
                    disabled={downloading}
                    className="gap-1.5"
                  >
                    {downloading ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Download className="size-3.5" />
                    )}
                    Download
                  </Button>
                </CardHeader>
                <CardContent>
                  {!canPreview ? (
                    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/30 px-4 py-12 text-center">
                      <FileText className="mb-2 size-8 text-muted-foreground" />
                      <p className="text-sm font-medium text-foreground">
                        Inline preview is not available for .{fileExt} files
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Download the file to open it on your device.
                      </p>
                    </div>
                  ) : fileExt === "pdf" ? (
                    <div className="overflow-hidden rounded-lg border border-border bg-muted/20">
                      <iframe
                        src={previewUrl}
                        title={note.title}
                        className="h-[520px] w-full"
                      />
                    </div>
                  ) : fileExt === "txt" ? (
                    <div className="max-h-[420px] overflow-auto rounded-lg border border-border bg-muted/30 p-4">
                      {txtLoading ? (
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-4 w-2/3" />
                          <Skeleton className="h-4 w-5/6" />
                        </div>
                      ) : txtPreview !== null ? (
                        <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-foreground">
                          {txtPreview}
                        </pre>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          Unable to load text preview.
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="flex justify-center overflow-hidden rounded-lg border border-border bg-muted/20 p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewUrl}
                        alt={note.title}
                        className="max-h-[520px] w-auto rounded object-contain"
                      />
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Star Reviews Section */}
              <Card className="border-border">
                <CardHeader>
                  <CardTitle className="text-lg font-bold">
                    Reviews ({note.ratingCount})
                  </CardTitle>
                  <CardDescription>
                    Read student and teacher feedback or share your rating.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {isOwner ? (
                    <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
                      You uploaded this note, so you cannot submit a review on your own material.
                    </div>
                  ) : !user ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 p-3.5">
                      <p className="text-sm text-muted-foreground">
                        Sign in to rate and review this note.
                      </p>
                      <Link href={`/login?redirect=${encodeURIComponent(`/notes/${note._id}`)}`}>
                        <Button size="sm">Sign in</Button>
                      </Link>
                    </div>
                  ) : (
                    <ReviewForm
                      key={myReview ? `${myReview._id}-${myReview.updatedAt}` : "new-review"}
                      noteId={note._id}
                      existingReview={myReview}
                      onReviewSaved={(review, ratingAverage, ratingCount) => {
                        setReviews((prev) => {
                          const exists = prev.some((r) => r._id === review._id);
                          return exists
                            ? prev.map((r) => (r._id === review._id ? review : r))
                            : [review, ...prev];
                        });
                        setNote((prev) =>
                          prev ? { ...prev, ratingAverage, ratingCount } : prev
                        );
                      }}
                      onReviewDeleted={(reviewId, ratingAverage, ratingCount) => {
                        setReviews((prev) => prev.filter((r) => r._id !== reviewId));
                        setNote((prev) =>
                          prev ? { ...prev, ratingAverage, ratingCount } : prev
                        );
                      }}
                    />
                  )}

                  {reviews.length === 0 ? (
                    <p className="py-4 text-center text-sm text-muted-foreground">
                      No reviews yet. Be the first to review this note!
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {reviews.map((rev) => (
                        <div
                          key={rev._id}
                          className="rounded-lg border border-border bg-card p-3.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-foreground">
                                {rev.user?.name ?? "User"}
                              </span>
                              <Badge variant="outline" className="h-4 px-1.5 text-[10px] capitalize">
                                {rev.user?.designation ?? "student"}
                              </Badge>
                              {user && rev.user?._id === user._id && (
                                <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                                  You
                                </Badge>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              <div className="flex items-center gap-0.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={cn(
                                      "size-3.5",
                                      star <= rev.rating
                                        ? "fill-amber-400 text-amber-500"
                                        : "text-muted-foreground/30"
                                    )}
                                  />
                                ))}
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {formatShortDate(rev.createdAt)}
                              </span>
                            </div>
                          </div>

                          {rev.comment && (
                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                              {rev.comment}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Right Sidebar Column */}
            <div className="space-y-6">
              {/* Action Card */}
              <Card className="border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold">Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  <Button
                    className="w-full gap-2"
                    onClick={handleDownload}
                    disabled={downloading}
                  >
                    {downloading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Download className="size-4" />
                    )}
                    Download Note
                  </Button>

                  {isOwner ? (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <Link href={`/notes/${note._id}/edit`}>
                        <Button variant="outline" className="w-full gap-1.5">
                          <Edit3 className="size-4" />
                          Edit
                        </Button>
                      </Link>
                      <Button
                        variant="destructive"
                        className="gap-1.5"
                        onClick={() => setDeleteOpen(true)}
                      >
                        <Trash2 className="size-4" />
                        Delete
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      onClick={handleBuyChocolateClick}
                      className="w-full gap-2 bg-chocolate text-white hover:bg-chocolate-hover"
                    >
                      <Cookie className="size-4" />
                      Buy Me a Chocolate
                    </Button>
                  )}

                  {!isOwner && (
                    <p className="text-center text-[11px] text-muted-foreground">
                      Rs 10 per chocolate • Simulated UPI appreciation
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Creator Card */}
              <Card className="border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold">Uploaded By</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Link
                    href={note.uploadedBy?._id ? `/creators/${note.uploadedBy._id}` : "#"}
                    className="group flex items-center gap-3"
                  >
                    <Avatar className="size-11 border border-border">
                      <AvatarFallback className="bg-primary/10 text-sm font-bold text-primary">
                        {getInitials(note.uploadedBy?.name ?? "U")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground group-hover:text-primary">
                        {note.uploadedBy?.name ?? "Creator"}
                      </p>
                      <Badge variant="secondary" className="mt-1 gap-1 capitalize">
                        {note.uploadedBy?.designation === "teacher" ? (
                          <UserCheck className="size-3" />
                        ) : (
                          <GraduationCap className="size-3" />
                        )}
                        {note.uploadedBy?.designation ?? "student"}
                      </Badge>
                    </div>
                  </Link>

                  {(note.uploadedBy?.college || note.uploadedBy?.department) && (
                    <div className="space-y-1 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                      {note.uploadedBy.college && (
                        <p className="font-medium text-foreground">{note.uploadedBy.college}</p>
                      )}
                      {note.uploadedBy.department && <p>{note.uploadedBy.department}</p>}
                    </div>
                  )}

                  {note.uploadedBy?._id && (
                    <Link href={`/creators/${note.uploadedBy._id}`} className="block">
                      <Button variant="outline" size="sm" className="w-full">
                        View Creator Profile
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Related Notes */}
          {relatedNotes.length > 0 && (
            <section className="space-y-4 pt-2">
              <h2 className="text-xl font-bold tracking-tight text-foreground">Related Notes</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {relatedNotes.map((rel) => (
                  <NoteCard key={rel._id} note={rel} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {note && (
        <BuyChocolateModal
          open={chocolateOpen}
          onOpenChange={setChocolateOpen}
          note={note}
          onSuccess={(tx) => {
            setNote((prev) =>
              prev ? { ...prev, chocolateCount: prev.chocolateCount + tx.quantity } : prev
            );
          }}
        />
      )}

      {/* Owner Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete this note?</DialogTitle>
            <DialogDescription>
              This permanently deletes &ldquo;{note?.title}&rdquo; and its reviews. This action cannot
              be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteNote} disabled={deletingNote}>
              {deletingNote ? (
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
