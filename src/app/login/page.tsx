"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { BookOpen, GraduationCap, Loader2, Sparkles, UserCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const DEMO_ACCOUNTS = [
  {
    label: "Aarav Sharma",
    role: "Student",
    email: "aarav@example.com",
    password: "Password@123",
  },
  {
    label: "Dr. Priya Nair",
    role: "Teacher",
    email: "priya.nair@example.com",
    password: "Password@123",
  },
] as const;

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, login } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [demoLoadingEmail, setDemoLoadingEmail] = useState<string | null>(null);

  const redirectTo = searchParams.get("redirect") || "/explore";

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    if (!loading && user) {
      router.replace(redirectTo);
    }
  }, [loading, user, redirectTo, router]);

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitting(true);
    try {
      await login(values.email, values.password);
      toast.success("Welcome back!");
      router.push(redirectTo);
    } catch {
      // Error toast is shown by AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (email: string, password: string) => {
    setValue("email", email);
    setValue("password", password);
    setDemoLoadingEmail(email);
    try {
      await login(email, password);
      toast.success("Signed in with demo account");
      router.push(redirectTo);
    } catch {
      // Error toast is shown by AuthContext
    } finally {
      setDemoLoadingEmail(null);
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
          <p className="text-xs text-muted-foreground">College Notes Sharing Platform</p>
        </div>
      </div>

      <Card className="w-full max-w-md border-border shadow-sm">
        <CardHeader className="space-y-1">
          <CardTitle className="text-xl font-bold text-foreground">Sign in</CardTitle>
          <CardDescription>
            Access your saved study materials, dashboard, and chocolate gifts.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-destructive">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={submitting || demoLoadingEmail !== null}>
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </Button>
          </form>

          <div className="space-y-2.5 rounded-xl border border-border bg-muted/40 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <Sparkles className="size-3.5 text-primary" />
              <span>One-Click Demo Accounts</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {DEMO_ACCOUNTS.map((demo) => {
                const isBusy = demoLoadingEmail === demo.email;
                return (
                  <Button
                    key={demo.email}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-auto justify-start gap-2 bg-card py-2 text-left"
                    disabled={submitting || demoLoadingEmail !== null}
                    onClick={() => handleDemoLogin(demo.email, demo.password)}
                  >
                    {isBusy ? (
                      <Loader2 className="size-4 shrink-0 animate-spin text-primary" />
                    ) : demo.role === "Teacher" ? (
                      <UserCheck className="size-4 shrink-0 text-primary" />
                    ) : (
                      <GraduationCap className="size-4 shrink-0 text-primary" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-foreground">
                        {demo.label}
                      </p>
                      <p className="text-[11px] text-muted-foreground">{demo.role} Demo</p>
                    </div>
                  </Button>
                );
              })}
            </div>
          </div>

          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-semibold text-primary hover:underline">
              Create one
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <Loader2 className="size-6 animate-spin text-primary" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
