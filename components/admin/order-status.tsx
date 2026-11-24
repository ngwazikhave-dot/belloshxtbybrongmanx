"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { saveOrderNote, transitionOrder } from "@/lib/actions/admin-orders";
import { cancelReasonLabels, cancelReasonValues } from "@/lib/conditions";
import { Select, Textarea } from "@/components/ui/form";

const legal: Record<string, string[]> = {
  pending_confirmation: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["dispatched", "cancelled"],
  dispatched: ["delivered", "cancelled"],
  delivered: ["completed"],
  completed: [],
  cancelled: [],
};

const labels: Record<string, string> = {
  pending_confirmation: "Pending confirmation",
  confirmed: "Confirmed",
  processing: "Processing",
  dispatched: "Dispatched",
  delivered: "Delivered",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function OrderStatusControl({ orderId, status }: { orderId: string; status: string }) {
  const router = useRouter();
  const [next, setNext] = useState("");
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const options = legal[status] ?? [];

  if (!options.length) {
    return <p className="rounded-xl border border-sand bg-paper p-3 text-sm text-stone">This order is {labels[status]?.toLowerCase() ?? status}. No further status changes.</p>;
  }

  const apply = async () => {
    if (!next) {
      setError("Choose the next status.");
      return;
    }
    if (next === "cancelled" && !reason) {
      setError("Choose a cancellation reason.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await transitionOrder({
        orderId,
        status: next,
        cancelReason: next === "cancelled" ? reason : null,
        note: note || null,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast.success(`Order moved to ${labels[next]}`);
      setNext("");
      setReason("");
      setNote("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-3 space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-xs text-stone">
          Next status
          <Select value={next} onChange={(event) => setNext(event.target.value)}>
            <option value="">Choose…</option>
            {options.map((option) => <option key={option} value={option}>{labels[option]}</option>)}
          </Select>
        </label>
        {next === "cancelled" ? (
          <label className="text-xs text-stone">
            Reason
            <Select value={reason} onChange={(event) => setReason(event.target.value)}>
              <option value="">Choose…</option>
              {cancelReasonValues.map((value) => <option key={value} value={value}>{cancelReasonLabels[value]}</option>)}
            </Select>
          </label>
        ) : null}
      </div>
      <label className="block text-xs text-stone">
        Note for this change (optional)
        <Textarea rows={2} value={note} onChange={(event) => setNote(event.target.value)} maxLength={1000} />
      </label>
      {error ? <p role="alert" className="text-sm text-sale">{error}</p> : null}
      <button type="button" onClick={apply} disabled={busy} className="min-h-11 rounded-xl bg-ink px-4 text-sm font-medium text-paper disabled:opacity-60">
        {busy ? "Updating…" : next ? `Move to ${labels[next]}` : "Update status"}
      </button>
      <p className="text-xs text-stone">Confirming decrements stock. Cancelling a confirmed-or-later order restores it.</p>
    </div>
  );
}

export function OrderNoteForm({ orderId, note }: { orderId: string; note: string }) {
  const router = useRouter();
  const [value, setValue] = useState(note);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      const result = await saveOrderNote(orderId, value);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast.success("Note saved");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-3">
      <Textarea rows={4} value={value} onChange={(event) => setValue(event.target.value)} maxLength={1000} aria-label="Internal notes" />
      {error ? <p className="mt-1 text-sm text-sale">{error}</p> : null}
      <button type="button" onClick={save} disabled={busy} className="mt-2 min-h-11 rounded-xl border border-ink px-4 text-sm">
        {busy ? "Saving…" : "Save note"}
      </button>
      <p className="mt-1 text-xs text-stone">Internal only. Not sent to WhatsApp automatically.</p>
    </div>
  );
}
