"use client";

import React, { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Cookie, ExternalLink, GraduationCap, Loader2, UserCheck } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { AppLayout } from "@/components/layout/AppLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import { api, getApiErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ApiSuccess, User } from "@/types";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  designation: z.enum(["student", "teacher"]),
  college: z.string().trim().max(160).optional(),
  department: z.string().trim().max(120).optional(),
  course: z.string().trim().max(120).optional(),
  year: z.string().trim().max(40).optional(),
  bio: z.string().trim().max(500).optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

function ProfileEditor({
  user,
  onSaved,
}: {
  user: User;
  onSaved: () => Promise<User | null>;
}) {
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      designation: user.designation,
      college: user.college ?? "",
      department: user.department ?? "",
      course: user.course ?? "",
      year: user.year ?? "",
      bio: user.bio ?? "",
    },
  });

  const designation = useWatch({ control, name: "designation" });

  const onSubmit = async (values: ProfileFormValues) => {
    setSaving(true);
    try {
      await api.put<ApiSuccess<{ user: User }>>("/users/profile", values);
      await onSaved();
      toast.success("Profile updated");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update profile"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Profile Settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your public academic profile and bio.
          </p>
        </div>

        <Link href={`/creators/${user._id}`}>
          <Button variant="outline" size="sm" className="gap-1.5">
            <ExternalLink className="size-3.5" />
            View Public Profile
          </Button>
        </Link>
      </div>

      <Card className="border-border">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-lg font-bold">Account Details</CardTitle>
            <CardDescription>{user.email}</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="gap-1 border border-chocolate-border bg-chocolate-soft text-chocolate hover:bg-chocolate-soft">
              <Cookie className="size-3.5" />
              {user.chocolateBalance} chocolates
            </Badge>
            <Badge variant="outline">Rs {user.totalEarnings} DEMO</Badge>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Designation</Label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setValue("designation", "student", { shouldValidate: true })}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition-all",
                    designation === "student"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground hover:bg-muted"
                  )}
                >
                  <GraduationCap className="size-4" />
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => setValue("designation", "teacher", { shouldValidate: true })}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition-all",
                    designation === "teacher"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground hover:bg-muted"
                  )}
                >
                  <UserCheck className="size-4" />
                  Teacher
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-name">Full Name *</Label>
              <Input id="profile-name" {...register("name")} />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="profile-college">College / University</Label>
                <Input id="profile-college" {...register("college")} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-department">Department</Label>
                <Input id="profile-department" {...register("department")} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-course">Course</Label>
                <Input id="profile-course" {...register("course")} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-year">
                  {designation === "teacher" ? "Role / Title" : "Year"}
                </Label>
                <Input id="profile-year" {...register("year")} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-bio">Bio</Label>
              <Textarea
                id="profile-bio"
                rows={3}
                maxLength={500}
                placeholder="Tell peers what subjects or topics you focus on..."
                {...register("bio")}
              />
              {errors.bio && <p className="text-xs text-destructive">{errors.bio.message}</p>}
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={saving} className="gap-2">
                {saving ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Profile"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();

  return (
    <AppLayout requireAuth>
      {user ? <ProfileEditor key={user._id} user={user} onSaved={refreshUser} /> : null}
    </AppLayout>
  );
}
