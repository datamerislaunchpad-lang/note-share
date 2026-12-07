"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Cookie,
  Receipt,
} from "lucide-react";
import { toast } from "sonner";
import { AppLayout } from "@/components/layout/AppLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api, getApiErrorMessage } from "@/lib/api";
import { formatShortDate } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { ApiSuccess, Pagination, Transaction, TransactionStatus } from "@/types";

const STATUS_STYLES: Record<TransactionStatus, string> = {
  SUCCESS: "border-emerald-200 bg-emerald-50 text-emerald-700",
  PENDING: "border-amber-200 bg-amber-50 text-amber-800",
  FAILED: "border-red-200 bg-red-50 text-red-700",
  CANCELLED: "border-slate-200 bg-slate-100 text-slate-600",
};

export default function TransactionsPage() {
  const [activeTab, setActiveTab] = useState<"sent" | "received">("sent");
  const [page, setPage] = useState(1);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const loadTransactions = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    try {
      const res = await api.get<ApiSuccess<{ transactions: Transaction[]; pagination: Pagination }>>(
        `/payments/${activeTab}`,
        { params: { page, limit: 20 } }
      );
      setTransactions(res.data.data.transactions);
      setPagination(res.data.data.pagination);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to load transactions"));
    } finally {
      setLoading(false);
    }
  }, [activeTab, page]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (!active) return;
      await loadTransactions();
    };
    void run();
    return () => {
      active = false;
    };
  }, [loadTransactions]);

  const switchTab = (tab: "sent" | "received") => {
    setActiveTab(tab);
    setPage(1);
  };

  return (
    <AppLayout requireAuth>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Transactions</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              History of simulated chocolates sent and received (Rs 10 per chocolate, DEMO).
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-border bg-card p-1">
            <button
              type="button"
              onClick={() => switchTab("sent")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors",
                activeTab === "sent"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <ArrowUpRight className="size-4" />
              Sent
            </button>
            <button
              type="button"
              onClick={() => switchTab("received")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors",
                activeTab === "received"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <ArrowDownLeft className="size-4" />
              Received
            </button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <Card className="border-dashed border-border">
            <CardContent className="flex flex-col items-center justify-center py-14 text-center">
              <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-chocolate-soft text-chocolate">
                <Receipt className="size-5" />
              </div>
              <h2 className="text-base font-semibold text-foreground">
                No {activeTab} transactions yet
              </h2>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                {activeTab === "sent"
                  ? "Support helpful note creators with simulated chocolates on any note page."
                  : "Share study notes to start receiving simulated chocolate appreciation."}
              </p>
              <Link href={activeTab === "sent" ? "/explore" : "/upload"} className="mt-4">
                <Button size="sm">
                  {activeTab === "sent" ? "Explore Notes" : "Upload a Note"}
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx) => {
              const counterpart = activeTab === "sent" ? tx.creator : tx.supporter;
              return (
                <Card key={tx._id} className="border-border">
                  <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant="outline"
                          className={cn("font-mono text-[11px] font-semibold", STATUS_STYLES[tx.status])}
                        >
                          {tx.status}
                        </Badge>
                        <span className="font-mono text-xs text-muted-foreground">
                          {tx.reference}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          • {formatShortDate(tx.createdAt)}
                        </span>
                      </div>

                      <div className="text-sm font-semibold text-foreground">
                        {activeTab === "sent" ? "To " : "From "}
                        {counterpart?._id ? (
                          <Link
                            href={`/creators/${counterpart._id}`}
                            className="text-primary hover:underline"
                          >
                            {counterpart.name}
                          </Link>
                        ) : (
                          "User"
                        )}
                        {tx.note && (
                          <>
                            {" "}
                            <span className="font-normal text-muted-foreground">for</span>{" "}
                            <Link
                              href={`/notes/${tx.note._id}`}
                              className="hover:text-primary hover:underline"
                            >
                              {tx.note.title}
                            </Link>
                          </>
                        )}
                      </div>

                      {tx.message && (
                        <p className="text-xs italic text-muted-foreground">
                          &ldquo;{tx.message}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border pt-2.5 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-chocolate-border bg-chocolate-soft px-2.5 py-0.5 text-xs font-semibold text-chocolate">
                        <Cookie className="size-3.5" />
                        {tx.quantity} chocolate{tx.quantity > 1 ? "s" : ""}
                      </span>
                      <span className="text-sm font-bold text-foreground">Rs {tx.amount}</span>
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
    </AppLayout>
  );
}
