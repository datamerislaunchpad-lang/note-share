"use client";

import React, { useState } from "react";
import { Loader2, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api, getApiErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ApiSuccess, Review } from "@/types";

interface ReviewFormProps {
  noteId: string;
  existingReview: Review | null;
  onReviewSaved: (review: Review, ratingAverage: number, ratingCount: number) => void;
  onReviewDeleted: (reviewId: string, ratingAverage: number, ratingCount: number) => void;
}

export function ReviewForm({
  noteId,
  existingReview,
  onReviewSaved,
  onReviewDeleted,
}: ReviewFormProps) {
  const [rating, setRating] = useState<number>(existingReview?.rating ?? 5);
  const [comment, setComment] = useState<string>(existingReview?.comment ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await api.post<
        ApiSuccess<{ review: Review; ratingAverage: number; ratingCount: number }>
      >(`/notes/${noteId}/reviews`, {
        rating,
        comment,
      });

      const { review, ratingAverage, ratingCount } = response.data.data;
      onReviewSaved(review, ratingAverage, ratingCount);
      toast.success(existingReview ? "Review updated" : "Review submitted");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not save review"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!existingReview) return;
    setDeleting(true);
    try {
      const response = await api.delete<
        ApiSuccess<{ message: string; ratingAverage: number; ratingCount: number }>
      >(`/notes/${noteId}/reviews`);

      const { ratingAverage, ratingCount } = response.data.data;
      onReviewDeleted(existingReview._id, ratingAverage, ratingCount);
      setRating(5);
      setComment("");
      toast.success("Review deleted");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not delete review"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-xl border border-border bg-muted/30 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label className="text-sm font-semibold">
          {existingReview ? "Update your review" : "Write a review"}
        </Label>
        <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`${star} star${star === 1 ? "" : "s"}`}
              className="rounded p-0.5 transition-transform hover:scale-110"
            >
              <Star
                className={cn(
                  "size-5",
                  star <= rating
                    ? "fill-amber-400 text-amber-500"
                    : "text-muted-foreground/40"
                )}
              />
            </button>
          ))}
        </div>
      </div>

      <Textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share what helped you most in these notes (optional)..."
        rows={3}
        maxLength={1000}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" size="sm" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              Saving...
            </>
          ) : existingReview ? (
            "Update Review"
          ) : (
            "Submit Review"
          )}
        </Button>

        {existingReview && (
          <Button
            type="button"
            size="sm"
            variant="destructive"
            disabled={deleting}
            onClick={handleDelete}
            className="gap-1"
          >
            {deleting ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Trash2 className="size-3.5" />
            )}
            Delete Review
          </Button>
        )}
      </div>
    </form>
  );
}
