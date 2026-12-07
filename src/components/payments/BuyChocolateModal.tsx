"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Cookie,
  Loader2,
  ShieldAlert,
  Smartphone,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api, getApiErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ApiSuccess, Note, Transaction } from "@/types";

const QUANTITY_OPTIONS = [1, 2, 3, 5, 10] as const;
const PRICE_PER_CHOCOLATE = 10;

type ModalStep = "select" | "demopay" | "success" | "failure";

interface BuyChocolateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  note: Note;
  onSuccess: (transaction: Transaction) => void;
}

export function BuyChocolateModal({
  open,
  onOpenChange,
  note,
  onSuccess,
}: BuyChocolateModalProps) {
  const [step, setStep] = useState<ModalStep>("select");
  const [quantity, setQuantity] = useState<number>(2);
  const [message, setMessage] = useState<string>("");
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [busyAction, setBusyAction] = useState<
    "create" | "success" | "failure" | "cancel" | null
  >(null);

  const resetModalState = () => {
    setStep("select");
    setQuantity(2);
    setMessage("");
    setTransaction(null);
    setBusyAction(null);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      if (busyAction !== null) return;
      resetModalState();
    }
    onOpenChange(nextOpen);
  };

  const handleCreateTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction("create");
    try {
      const response = await api.post<ApiSuccess<{ transaction: Transaction }>>("/payments", {
        noteId: note._id,
        quantity,
        message: message.trim(),
      });
      setTransaction(response.data.data.transaction);
      setStep("demopay");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not initiate simulated payment"));
    } finally {
      setBusyAction(null);
    }
  };

  const handleSimulateSuccess = async () => {
    if (!transaction) return;
    setBusyAction("success");
    try {
      const response = await api.post<ApiSuccess<{ transaction: Transaction }>>(
        `/payments/${transaction._id}/simulate-success`
      );
      const completed = response.data.data.transaction;
      setTransaction(completed);
      setStep("success");
      onSuccess(completed);
      toast.success(`Sent ${completed.quantity} chocolate${completed.quantity > 1 ? "s" : ""}!`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to complete simulated payment"));
    } finally {
      setBusyAction(null);
    }
  };

  const handleSimulateFailure = async () => {
    if (!transaction) return;
    setBusyAction("failure");
    try {
      const response = await api.post<ApiSuccess<{ transaction: Transaction }>>(
        `/payments/${transaction._id}/simulate-failure`
      );
      setTransaction(response.data.data.transaction);
      setStep("failure");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not simulate payment failure"));
    } finally {
      setBusyAction(null);
    }
  };

  const handleCancelPayment = async () => {
    if (!transaction) {
      handleOpenChange(false);
      return;
    }
    setBusyAction("cancel");
    try {
      await api.post(`/payments/${transaction._id}/cancel`);
      toast.info("Simulated payment cancelled");
      resetModalState();
      onOpenChange(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not cancel transaction"));
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        {step === "select" && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-chocolate-soft text-chocolate">
                  <Cookie className="size-4" />
                </div>
                <div>
                  <DialogTitle>Buy Me a Chocolate</DialogTitle>
                  <DialogDescription>
                    Thank {note.uploadedBy?.name ?? "this creator"} (Rs 10 per chocolate • DEMO)
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <form onSubmit={handleCreateTransaction} className="space-y-4">
              <div className="space-y-2">
                <Label>Choose quantity</Label>
                <div className="grid grid-cols-5 gap-2">
                  {QUANTITY_OPTIONS.map((qty) => {
                    const selected = quantity === qty;
                    return (
                      <button
                        key={qty}
                        type="button"
                        onClick={() => setQuantity(qty)}
                        className={cn(
                          "flex flex-col items-center justify-center rounded-lg border py-2.5 text-center transition-all",
                          selected
                            ? "border-chocolate bg-chocolate text-white shadow-xs"
                            : "border-chocolate-border bg-chocolate-soft/60 text-chocolate hover:bg-chocolate-soft"
                        )}
                      >
                        <span className="text-sm font-bold">{qty}</span>
                        <span
                          className={cn(
                            "text-[10px]",
                            selected ? "text-white/90" : "text-chocolate/80"
                          )}
                        >
                          Rs {qty * PRICE_PER_CHOCOLATE}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="chocolate-message">Optional appreciation note</Label>
                <Textarea
                  id="chocolate-message"
                  rows={3}
                  maxLength={500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Thanks for sharing these super helpful notes!"
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border border-chocolate-border bg-chocolate-soft/50 px-3.5 py-2.5 text-sm">
                <span className="font-medium text-chocolate">Simulated Total</span>
                <span className="text-base font-bold text-chocolate">
                  Rs {quantity * PRICE_PER_CHOCOLATE}
                </span>
              </div>

              <Button
                type="submit"
                disabled={busyAction !== null}
                className="w-full gap-2 bg-chocolate text-white hover:bg-chocolate-hover"
              >
                {busyAction === "create" ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Preparing DemoPay UPI...
                  </>
                ) : (
                  <>
                    <Smartphone className="size-4" />
                    Continue to DemoPay UPI (Rs {quantity * PRICE_PER_CHOCOLATE})
                  </>
                )}
              </Button>
            </form>
          </>
        )}

        {step === "demopay" && transaction && (
          <>
            <DialogHeader>
              <div className="flex items-center justify-between gap-2 pr-6">
                <div className="flex items-center gap-2">
                  <Smartphone className="size-5 text-primary" />
                  <DialogTitle>DemoPay UPI</DialogTitle>
                </div>
                <Badge className="bg-amber-100 font-mono text-[11px] font-bold text-amber-900 hover:bg-amber-100">
                  DEMO
                </Badge>
              </div>
              <DialogDescription>
                Simulated UPI gateway — no real money or bank account is charged.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2.5 rounded-xl border border-border bg-muted/40 p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Paying to</span>
                  <span className="font-semibold text-foreground">
                    {note.uploadedBy?.name ?? "Creator"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">For note</span>
                  <span className="max-w-[210px] truncate font-medium text-foreground">
                    {note.title}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Chocolates</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-chocolate">
                    <Cookie className="size-3.5" />
                    {transaction.quantity}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-2.5">
                  <span className="font-semibold text-foreground">Amount</span>
                  <span className="text-lg font-bold text-foreground">
                    Rs {transaction.amount}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Reference</span>
                  <span className="font-mono">{transaction.reference}</span>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900">
                <ShieldAlert className="mt-0.5 size-4 shrink-0" />
                <span>
                  This is a simulated DEMO screen. Choose an outcome below to test the flow.
                </span>
              </div>

              <div className="space-y-2">
                <Button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={handleSimulateSuccess}
                  className="w-full gap-2 bg-chocolate text-white hover:bg-chocolate-hover"
                >
                  {busyAction === "success" ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Processing Pay Now...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="size-4" />
                      Pay Now (Simulate Success)
                    </>
                  )}
                </Button>

                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={busyAction !== null}
                    onClick={handleSimulateFailure}
                    className="gap-1.5"
                  >
                    {busyAction === "failure" ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <AlertTriangle className="size-4" />
                    )}
                    Simulate Failure
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    disabled={busyAction !== null}
                    onClick={handleCancelPayment}
                  >
                    {busyAction === "cancel" ? "Cancelling..." : "Cancel"}
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}

        {step === "success" && transaction && (
          <div className="space-y-4 py-2 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="size-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-foreground">Chocolates Sent!</h3>
              <p className="text-sm text-muted-foreground">
                You thanked <strong className="text-foreground">{note.uploadedBy?.name}</strong>{" "}
                with{" "}
                <strong className="text-chocolate">
                  {transaction.quantity} chocolate{transaction.quantity > 1 ? "s" : ""}
                </strong>{" "}
                (Rs {transaction.amount} DEMO).
              </p>
            </div>
            <div className="rounded-lg bg-muted/50 px-3 py-2 font-mono text-xs text-muted-foreground">
              Ref: {transaction.reference}
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link href="/transactions" onClick={() => handleOpenChange(false)}>
                <Button variant="outline" className="w-full">
                  View Transactions
                </Button>
              </Link>
              <Button
                type="button"
                onClick={() => handleOpenChange(false)}
                className="w-full bg-chocolate text-white hover:bg-chocolate-hover"
              >
                Done
              </Button>
            </div>
          </div>
        )}

        {step === "failure" && transaction && (
          <div className="space-y-4 py-2 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-red-100 text-red-700">
              <XCircle className="size-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-foreground">Simulated Payment Failed</h3>
              <p className="text-sm text-muted-foreground">
                No chocolates were sent and the creator was not credited.
              </p>
            </div>
            <div className="rounded-lg bg-muted/50 px-3 py-2 font-mono text-xs text-muted-foreground">
              Ref: {transaction.reference}
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
                Close
              </Button>
              <Button
                type="button"
                onClick={() => {
                  setTransaction(null);
                  setStep("select");
                }}
                className="bg-chocolate text-white hover:bg-chocolate-hover"
              >
                Try Again
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
