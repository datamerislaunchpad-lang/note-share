"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  FileText,
  Loader2,
  UploadCloud,
  X,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { api, getApiErrorMessage } from "@/lib/api";
import { formatFileSize, getFileExtension } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { ApiSuccess, Note, NoteStatus } from "@/types";

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([
  "pdf",
  "doc",
  "docx",
  "ppt",
  "pptx",
  "txt",
  "jpg",
  "jpeg",
  "png",
]);

const noteFormSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(160),
  subject: z.string().trim().min(1, "Subject is required").max(120),
  description: z.string().trim().max(2000).optional(),
  department: z.string().trim().max(120).optional(),
  course: z.string().trim().max(120).optional(),
  year: z.string().trim().max(40).optional(),
  semester: z.string().trim().max(40).optional(),
  status: z.enum(["published", "private"]),
});

type NoteFormValues = z.infer<typeof noteFormSchema>;

interface NoteFormProps {
  mode: "create" | "edit";
  initialNote?: Note;
  onSuccess?: (note: Note) => void;
}

export function NoteForm({ mode, initialNote, onSuccess }: NoteFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<NoteFormValues>({
    resolver: zodResolver(noteFormSchema),
    defaultValues: {
      title: initialNote?.title ?? "",
      subject: initialNote?.subject ?? "",
      description: initialNote?.description ?? "",
      department: initialNote?.department ?? "",
      course: initialNote?.course ?? "",
      year: initialNote?.year ?? "",
      semester: initialNote?.semester ?? "",
      status: initialNote?.status ?? "published",
    },
  });

  const statusValue = useWatch({ control, name: "status" });

  const validateAndSelectFile = (file: File | null) => {
    if (!file) return;
    const ext = getFileExtension(file.name);
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      setFileError("Only pdf, doc, docx, ppt, pptx, txt, jpg, and png files are allowed.");
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFileError("File size must be 20 MB or less.");
      setSelectedFile(null);
      return;
    }
    setFileError(null);
    setSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0] ?? null;
    validateAndSelectFile(file);
  };

  const onSubmit = async (values: NoteFormValues) => {
    if (mode === "create" && !selectedFile) {
      setFileError("Please attach a study note file to upload.");
      return;
    }

    setSubmitting(true);
    setUploadProgress(0);

    try {
      if (mode === "create" && selectedFile) {
        const formData = new FormData();
        formData.append("file", selectedFile);
        formData.append("title", values.title);
        formData.append("subject", values.subject);
        formData.append("description", values.description ?? "");
        formData.append("department", values.department ?? "");
        formData.append("course", values.course ?? "");
        formData.append("year", values.year ?? "");
        formData.append("semester", values.semester ?? "");
        formData.append("status", values.status);

        const response = await api.post<ApiSuccess<{ note: Note }>>("/notes", formData, {
          headers: { "Content-Type": "multipart/form-data" },
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total && progressEvent.total > 0) {
              const pct = Math.min(
                100,
                Math.round((progressEvent.loaded * 100) / progressEvent.total)
              );
              setUploadProgress(pct);
            }
          },
        });

        const created = response.data.data.note;
        toast.success("Study note uploaded!");
        if (onSuccess) onSuccess(created);
        else router.push(`/notes/${created._id}`);
      } else if (mode === "edit" && initialNote) {
        const response = await api.put<ApiSuccess<{ note: Note }>>(
          `/notes/${initialNote._id}`,
          values
        );
        const updated = response.data.data.note;
        toast.success("Note updated successfully!");
        if (onSuccess) onSuccess(updated);
        else router.push(`/notes/${updated._id}`);
      }
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          mode === "create" ? "Failed to upload note" : "Failed to update note"
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="border-border shadow-xs">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-foreground">
          {mode === "create" ? "Upload Study Note" : "Edit Study Note"}
        </CardTitle>
        <CardDescription>
          {mode === "create"
            ? "Supported formats: PDF, DOC, DOCX, PPT, PPTX, TXT, JPG, PNG (max 20 MB)."
            : "Update your study note details or visibility settings."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {mode === "create" ? (
            <div className="space-y-2">
              <Label>Study Note File *</Label>
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                }}
                onDrop={handleDrop}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors",
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-border bg-muted/30 hover:border-primary/50 hover:bg-muted/50"
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => validateAndSelectFile(e.target.files?.[0] ?? null)}
                />

                {selectedFile ? (
                  <div className="flex w-full max-w-md items-center justify-between gap-3 rounded-lg border border-border bg-card p-3 text-left shadow-xs">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <FileText className="size-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {selectedFile.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(selectedFile.size)} •{" "}
                          {getFileExtension(selectedFile.name).toUpperCase()}
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Remove file"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <UploadCloud className="size-6" />
                    </div>
                    <p className="text-sm font-semibold text-foreground">
                      Drag and drop your file here, or click to browse
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      PDF, DOC, DOCX, PPT, PPTX, TXT, JPG, PNG up to 20 MB
                    </p>
                  </>
                )}
              </div>

              {fileError && <p className="text-xs text-destructive">{fileError}</p>}

              {submitting && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">
                      {uploadProgress < 100 ? "Uploading file..." : "Processing note..."}
                    </span>
                    <span className="font-mono text-muted-foreground">{uploadProgress}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-200"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            initialNote && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 px-4 py-3 text-xs">
                <div className="flex min-w-0 items-center gap-2.5">
                  <CheckCircle2 className="size-4 shrink-0 text-primary" />
                  <span className="truncate font-semibold text-foreground">
                    {initialNote.file.originalName}
                  </span>
                  <Badge variant="outline" className="font-mono text-[10px] uppercase">
                    {getFileExtension(initialNote.file.originalName)}
                  </Badge>
                </div>
                <span className="text-muted-foreground">
                  {formatFileSize(initialNote.file.size)}
                </span>
              </div>
            )
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="note-title">Title *</Label>
              <Input
                id="note-title"
                placeholder="e.g. Data Structures & Algorithms Quick Revision"
                {...register("title")}
              />
              {errors.title && (
                <p className="text-xs text-destructive">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="note-subject">Subject *</Label>
              <Input
                id="note-subject"
                placeholder="e.g. Algorithms"
                {...register("subject")}
              />
              {errors.subject && (
                <p className="text-xs text-destructive">{errors.subject.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Visibility</Label>
              <Select
                value={statusValue}
                onValueChange={(val) =>
                  setValue("status", (val as NoteStatus) ?? "published", {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="published">Published (Visible in Explore)</SelectItem>
                  <SelectItem value="private">Private (Only visible to you)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="note-description">Description</Label>
              <Textarea
                id="note-description"
                rows={3}
                placeholder="Summarize what topics, chapters, or exam prep this note covers..."
                {...register("description")}
              />
              {errors.description && (
                <p className="text-xs text-destructive">{errors.description.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="note-department">Department</Label>
              <Input
                id="note-department"
                placeholder="e.g. Computer Science"
                {...register("department")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="note-course">Course</Label>
              <Input
                id="note-course"
                placeholder="e.g. B.Tech CSE"
                {...register("course")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="note-year">Year</Label>
              <Input id="note-year" placeholder="e.g. 3rd Year" {...register("year")} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="note-semester">Semester</Label>
              <Input id="note-semester" placeholder="e.g. Sem 5" {...register("semester")} />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => router.back()}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting} className="gap-2">
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {mode === "create" ? "Uploading..." : "Saving..."}
                </>
              ) : mode === "create" ? (
                "Publish Note"
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
