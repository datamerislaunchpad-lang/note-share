"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Cookie,
  FileText,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Upload,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { AppLayout } from "@/components/layout/AppLayout";
import { NoteCard } from "@/components/notes/NoteCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { api, getApiErrorMessage } from "@/lib/api";
import type { ApiSuccess, Note, Pagination } from "@/types";

interface ExploreFilters {
  search: string;
  subject: string;
  department: string;
  course: string;
  year: string;
  semester: string;
  fileType: string;
  designation: string;
  sort: "newest" | "downloads" | "chocolates" | "rating";
}

const DEFAULT_FILTERS: ExploreFilters = {
  search: "",
  subject: "",
  department: "",
  course: "",
  year: "all",
  semester: "all",
  fileType: "all",
  designation: "all",
  sort: "newest",
};

interface PlatformStats {
  totalNotes: number;
  totalUsers: number;
  totalChocolates: number;
}

export default function ExplorePage() {
  const [filters, setFilters] = useState<ExploreFilters>(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [notes, setNotes] = useState<Note[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    api
      .get<ApiSuccess<PlatformStats>>("/stats")
      .then((res) => setStats(res.data.data))
      .catch(() => {
        // Stats banner is optional
      });
  }, []);

  const fetchNotes = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    try {
      const params: Record<string, string | number> = {
        page,
        limit: 12,
        sort: filters.sort,
      };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (filters.subject.trim()) params.subject = filters.subject.trim();
      if (filters.department.trim()) params.department = filters.department.trim();
      if (filters.course.trim()) params.course = filters.course.trim();
      if (filters.year !== "all") params.year = filters.year;
      if (filters.semester !== "all") params.semester = filters.semester;
      if (filters.fileType !== "all") params.fileType = filters.fileType;
      if (filters.designation !== "all") params.designation = filters.designation;

      const response = await api.get<ApiSuccess<{ notes: Note[]; pagination: Pagination }>>(
        "/notes",
        { params }
      );
      setNotes(response.data.data.notes);
      setPagination(response.data.data.pagination);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to load study notes"));
    } finally {
      setLoading(false);
    }
  }, [
    page,
    debouncedSearch,
    filters.subject,
    filters.department,
    filters.course,
    filters.year,
    filters.semester,
    filters.fileType,
    filters.designation,
    filters.sort,
  ]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (!active) return;
      await fetchNotes();
    };
    void run();
    return () => {
      active = false;
    };
  }, [fetchNotes]);

  const updateFilter = <K extends keyof ExploreFilters>(key: K, value: ExploreFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setDebouncedSearch("");
    setPage(1);
  };

  const hasActiveFilters =
    filters.search !== "" ||
    filters.subject !== "" ||
    filters.department !== "" ||
    filters.course !== "" ||
    filters.year !== "all" ||
    filters.semester !== "all" ||
    filters.fileType !== "all" ||
    filters.designation !== "all" ||
    filters.sort !== "newest";

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Hero / Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Explore Study Notes
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Discover peer-reviewed lecture notes, exam sheets, and guides shared by students and teachers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {stats && (
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1 font-medium text-foreground">
                  <FileText className="size-3.5 text-primary" />
                  {stats.totalNotes} notes
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 font-medium text-foreground">
                  <Users className="size-3.5 text-primary" />
                  {stats.totalUsers} learners
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 font-semibold text-chocolate">
                  <Cookie className="size-3.5" />
                  {stats.totalChocolates} chocolates
                </span>
              </div>
            )}
            <Link href="/upload">
              <Button size="sm" className="gap-1.5">
                <Upload className="size-4" />
                Upload Note
              </Button>
            </Link>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={filters.search}
                onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                placeholder="Search by title, subject, course, or keyword..."
                className="pl-9"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={filters.designation}
                onValueChange={(val) => updateFilter("designation", val ?? "all")}
              >
                <SelectTrigger className="w-[150px] bg-background">
                  <SelectValue placeholder="Creator role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Creators</SelectItem>
                  <SelectItem value="student">Students</SelectItem>
                  <SelectItem value="teacher">Teachers</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={filters.fileType}
                onValueChange={(val) => updateFilter("fileType", val ?? "all")}
              >
                <SelectTrigger className="w-[130px] bg-background">
                  <SelectValue placeholder="File type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Files</SelectItem>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="txt">TXT</SelectItem>
                  <SelectItem value="doc">DOC</SelectItem>
                  <SelectItem value="docx">DOCX</SelectItem>
                  <SelectItem value="ppt">PPT</SelectItem>
                  <SelectItem value="pptx">PPTX</SelectItem>
                  <SelectItem value="jpg">JPG</SelectItem>
                  <SelectItem value="png">PNG</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={filters.sort}
                onValueChange={(val) =>
                  updateFilter("sort", (val as ExploreFilters["sort"]) ?? "newest")
                }
              >
                <SelectTrigger className="w-[165px] bg-background">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="downloads">Most Downloaded</SelectItem>
                  <SelectItem value="chocolates">Most Chocolates</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                </SelectContent>
              </Select>

              <Button
                type="button"
                variant={showAdvancedFilters ? "secondary" : "outline"}
                size="sm"
                className="gap-1.5"
                onClick={() => setShowAdvancedFilters((prev) => !prev)}
              >
                <SlidersHorizontal className="size-3.5" />
                Filters
              </Button>

              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="gap-1 text-muted-foreground"
                  onClick={resetFilters}
                >
                  <RotateCcw className="size-3.5" />
                  Reset
                </Button>
              )}
            </div>
          </div>

          {showAdvancedFilters && (
            <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-2 lg:grid-cols-5">
              <div className="space-y-1">
                <Label htmlFor="filter-subject" className="text-xs text-muted-foreground">
                  Subject
                </Label>
                <Input
                  id="filter-subject"
                  placeholder="e.g. Algorithms"
                  value={filters.subject}
                  onChange={(e) => updateFilter("subject", e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="filter-department" className="text-xs text-muted-foreground">
                  Department
                </Label>
                <Input
                  id="filter-department"
                  placeholder="e.g. Computer Science"
                  value={filters.department}
                  onChange={(e) => updateFilter("department", e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="filter-course" className="text-xs text-muted-foreground">
                  Course
                </Label>
                <Input
                  id="filter-course"
                  placeholder="e.g. B.Tech CSE"
                  value={filters.course}
                  onChange={(e) => updateFilter("course", e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Year</Label>
                <Select
                  value={filters.year}
                  onValueChange={(val) => updateFilter("year", val ?? "all")}
                >
                  <SelectTrigger className="w-full bg-background">
                    <SelectValue placeholder="All Years" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Years</SelectItem>
                    <SelectItem value="1st Year">1st Year</SelectItem>
                    <SelectItem value="2nd Year">2nd Year</SelectItem>
                    <SelectItem value="3rd Year">3rd Year</SelectItem>
                    <SelectItem value="4th Year">4th Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Semester</Label>
                <Select
                  value={filters.semester}
                  onValueChange={(val) => updateFilter("semester", val ?? "all")}
                >
                  <SelectTrigger className="w-full bg-background">
                    <SelectValue placeholder="All Semesters" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Semesters</SelectItem>
                    <SelectItem value="Sem 1">Sem 1</SelectItem>
                    <SelectItem value="Sem 2">Sem 2</SelectItem>
                    <SelectItem value="Sem 3">Sem 3</SelectItem>
                    <SelectItem value="Sem 4">Sem 4</SelectItem>
                    <SelectItem value="Sem 5">Sem 5</SelectItem>
                    <SelectItem value="Sem 6">Sem 6</SelectItem>
                    <SelectItem value="Sem 7">Sem 7</SelectItem>
                    <SelectItem value="Sem 8">Sem 8</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>

        {/* Results Meta */}
        {!loading && (
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Showing <strong className="text-foreground">{notes.length}</strong> of{" "}
              <strong className="text-foreground">{pagination.total}</strong> study notes
            </span>
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>
          </div>
        )}

        {/* Notes Grid */}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="space-y-3 rounded-xl border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-5 w-28" />
                  <Skeleton className="h-5 w-12" />
                </div>
                <Skeleton className="h-6 w-4/5" />
                <Skeleton className="h-10 w-full" />
                <div className="flex items-center justify-between pt-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-5 w-14 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Filter className="size-5" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">No matching notes found</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Try adjusting your search keywords or clearing your active filters.
            </p>
            {hasActiveFilters && (
              <Button variant="outline" size="sm" className="mt-4 gap-1.5" onClick={resetFilters}>
                <RotateCcw className="size-3.5" />
                Clear all filters
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {notes.map((note) => (
              <NoteCard key={note._id} note={note} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="gap-1"
            >
              <ChevronLeft className="size-4" />
              Previous
            </Button>

            <span className="px-3 text-sm font-medium text-foreground">
              Page {pagination.page} of {pagination.totalPages}
            </span>

            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              className="gap-1"
            >
              Next
              <ChevronRight className="size-4" />
            </Button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
