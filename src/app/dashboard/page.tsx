"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Cookie,
  Download,
  FileText,
  IndianRupee,
  Plus,
  Star,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { AppLayout } from "@/components/layout/AppLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { api, getApiErrorMessage } from "@/lib/api";
import { formatShortDate } from "@/lib/formatters";
import type { ApiSuccess, DashboardData } from "@/types";

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;

    api
      .get<ApiSuccess<DashboardData>>("/dashboard")
      .then((res) => {
        if (active) setData(res.data.data);
      })
      .catch((error) => {
        if (active) {
          toast.error(getApiErrorMessage(error, "Failed to load dashboard"));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const chartData =
    data?.monthlyEarnings.map((m) => ({
      ...m,
      shortMonth: m.label.split(" ")[0] ?? m.month,
    })) ?? [];

  return (
    <AppLayout requireAuth>
      <div className="space-y-6">
        {/* Greeting Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Welcome back, {user?.name?.split(" ")[0] ?? "Scholar"}!
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {user?.college
                ? `${user.college}${user.department ? ` • ${user.department}` : ""}`
                : "Track your uploaded notes, downloads, and simulated chocolate earnings."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link href="/explore">
              <Button variant="outline" size="sm">
                Explore Notes
              </Button>
            </Link>
            <Link href="/upload">
              <Button size="sm" className="gap-1.5">
                <Plus className="size-4" />
                Upload Note
              </Button>
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-28 rounded-xl" />
              ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              <Skeleton className="h-80 rounded-xl lg:col-span-2" />
              <Skeleton className="h-80 rounded-xl" />
            </div>
          </div>
        ) : data ? (
          <>
            {/* Stat Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="border-border">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Notes Shared
                  </CardTitle>
                  <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <FileText className="size-4" />
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-foreground">{data.totals.totalNotes}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {data.totals.publishedNotes} published • {data.totals.privateNotes} private
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Total Downloads
                  </CardTitle>
                  <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Download className="size-4" />
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-foreground">{data.totals.totalDownloads}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Avg rating:{" "}
                    {data.totals.totalReviewsReceived > 0
                      ? `${data.totals.averageRating.toFixed(1)} (${data.totals.totalReviewsReceived})`
                      : "No reviews yet"}
                  </p>
                </CardContent>
              </Card>

              <Card className="border-chocolate-border bg-chocolate-soft/30">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xs font-semibold uppercase tracking-wider text-chocolate">
                    Chocolates Received
                  </CardTitle>
                  <div className="flex size-8 items-center justify-center rounded-lg bg-chocolate-soft text-chocolate">
                    <Cookie className="size-4" />
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-chocolate">
                    {data.totals.chocolateBalance}
                  </p>
                  <p className="mt-1 text-xs text-chocolate/80">
                    Sent {data.totals.totalChocolatesSent} to creators
                  </p>
                </CardContent>
              </Card>

              <Card className="border-chocolate-border bg-chocolate-soft/30">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xs font-semibold uppercase tracking-wider text-chocolate">
                    Simulated Earnings
                  </CardTitle>
                  <div className="flex size-8 items-center justify-center rounded-lg bg-chocolate-soft text-chocolate">
                    <IndianRupee className="size-4" />
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-chocolate">
                    Rs {data.totals.totalEarnings}
                  </p>
                  <p className="mt-1 text-xs text-chocolate/80">
                    Demo value (Rs 10 / chocolate)
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Chart + Recent Activity */}
            <div className="grid gap-6 lg:grid-cols-3">
              <Card className="border-border lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg font-bold">12-Month Simulated Earnings</CardTitle>
                  <CardDescription>
                    Monthly chocolate appreciation earned (Rs INR, DEMO).
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={chartData}
                        margin={{ top: 8, right: 12, left: -10, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis
                          dataKey="shortMonth"
                          tick={{ fill: "#475569", fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: "#475569", fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                          allowDecimals={false}
                        />
                        <Tooltip
                          formatter={(value) => [`Rs ${String(value ?? 0)}`, "Earnings"]}
                          labelFormatter={(_label, payload) => {
                            const item = payload?.[0]?.payload as { label?: string } | undefined;
                            return item?.label ?? "";
                          }}
                          contentStyle={{
                            borderRadius: "8px",
                            borderColor: "#e2e8f0",
                            fontSize: "12px",
                          }}
                        />
                        <Bar
                          dataKey="earnings"
                          fill="#7c3f18"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={36}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border">
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                  <div>
                    <CardTitle className="text-lg font-bold">Recent Activity</CardTitle>
                    <CardDescription>Chocolates & reviews</CardDescription>
                  </div>
                  <Link href="/transactions">
                    <Button variant="ghost" size="xs">
                      View all
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent>
                  {data.recentActivity.length === 0 ? (
                    <p className="py-10 text-center text-sm text-muted-foreground">
                      No recent activity yet. Upload a note or support a creator!
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {data.recentActivity.slice(0, 8).map((item) => (
                        <div
                          key={`${item.type}-${item.id}`}
                          className="flex items-start gap-3 rounded-lg border border-border/80 bg-muted/30 p-3 text-xs"
                        >
                          <div className="mt-0.5 shrink-0">
                            {item.type === "chocolate_received" ? (
                              <div className="flex size-7 items-center justify-center rounded-full bg-chocolate-soft text-chocolate">
                                <ArrowDownLeft className="size-3.5" />
                              </div>
                            ) : item.type === "chocolate_sent" ? (
                              <div className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                                <ArrowUpRight className="size-3.5" />
                              </div>
                            ) : (
                              <div className="flex size-7 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                                <Star className="size-3.5 fill-amber-400" />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1 space-y-1">
                            {item.type === "review_received" ? (
                              <p className="text-foreground">
                                <strong>{item.actor?.name ?? "Someone"}</strong> rated{" "}
                                {item.note ? (
                                  <Link
                                    href={`/notes/${item.note._id}`}
                                    className="font-medium text-primary hover:underline"
                                  >
                                    {item.note.title}
                                  </Link>
                                ) : (
                                  "your note"
                                )}{" "}
                                <span className="font-semibold">({item.rating}/5 ★)</span>
                              </p>
                            ) : (
                              <p className="text-foreground">
                                {item.type === "chocolate_received" ? (
                                  <>
                                    <strong>{item.actor?.name ?? "Supporter"}</strong> sent{" "}
                                    <span className="font-semibold text-chocolate">
                                      {item.quantity} chocolate
                                      {(item.quantity ?? 1) > 1 ? "s" : ""}
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    Sent{" "}
                                    <span className="font-semibold text-chocolate">
                                      {item.quantity} chocolate
                                      {(item.quantity ?? 1) > 1 ? "s" : ""}
                                    </span>{" "}
                                    to <strong>{item.actor?.name ?? "Creator"}</strong>
                                  </>
                                )}
                                {item.note && (
                                  <>
                                    {" "}
                                    for{" "}
                                    <Link
                                      href={`/notes/${item.note._id}`}
                                      className="font-medium text-primary hover:underline"
                                    >
                                      {item.note.title}
                                    </Link>
                                  </>
                                )}
                              </p>
                            )}

                            <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                              <span>{formatShortDate(item.createdAt)}</span>
                              {item.status && (
                                <Badge variant="outline" className="h-4 px-1 text-[9px]">
                                  {item.status}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        ) : null}
      </div>
    </AppLayout>
  );
}
