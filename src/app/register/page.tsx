"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { BookOpen, GraduationCap, Loader2, UserCheck } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
  designation: z.enum(["student", "teacher"]),
  college: z.string().trim().max(160).optional(),
  department: z.string().trim().max(120).optional(),
  course: z.string().trim().max(120).optional(),
  year: z.string().trim().max(40).optional(),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { user, loading, register: registerUser } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      designation: "student",
      college: "",
      department: "",
      course: "",
      year: "",
    },
  });

  const designation = useWatch({ control, name: "designation" });

  useEffect(() => {
    if (!loading && user) {
      router.replace("/explore");
    }
  }, [loading, user, router]);

  const onSubmit = async (values: RegisterFormValues) => {
    setSubmitting(true);
    try {
      await registerUser(values);
      toast.success("Account created! Welcome to Notes & Chocolates.");
      router.push("/explore");
    } catch {
      // Error toast is handled in AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <div className="mb-6 flex items-center gap-2.5">
        <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
          <BookOpen className="size-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">Notes & Chocolates</h1>
          <p className="text-xs text-muted-foreground">Join your campus study community</p>
        </div>
      </div>

      <Card className="w-full max-w-lg border-border shadow-sm">
        <CardHeader className="space-y-1">
          <CardTitle className="text-xl font-bold text-foreground">Create your account</CardTitle>
          <CardDescription>
            Sign up as a student or teacher to share notes, review materials, and thank creators.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label>I am joining as a</Label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setValue("designation", "student", { shouldValidate: true })}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-all",
                    designation === "student"
                      ? "border-primary bg-primary/10 text-primary shadow-xs"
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
                    "flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-all",
                    designation === "teacher"
                      ? "border-primary bg-primary/10 text-primary shadow-xs"
                      : "border-border bg-card text-muted-foreground hover:bg-muted"
                  )}
                >
                  <UserCheck className="size-4" />
                  Teacher
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" placeholder="Aarav Sharma" {...register("name")} />
                {errors.name && (
                  <p className="text-xs text-destructive">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@college.edu"
                  autoComplete="email"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Minimum 6 characters"
                autoComplete="new-password"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-destructive">{errors.password.message}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="college">College / University</Label>
                <Input id="college" placeholder="Optional" {...register("college")} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="department">Department</Label>
                <Input id="department" placeholder="e.g. Computer Science" {...register("department")} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="course">Course</Label>
                <Input id="course" placeholder="e.g. B.Tech CSE" {...register("course")} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="year">{designation === "teacher" ? "Role / Title" : "Year"}</Label>
                <Input
                  id="year"
                  placeholder={designation === "teacher" ? "e.g. Faculty" : "e.g. 3rd Year"}
                  {...register("year")}
                />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                "Create account"
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
