"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { orderTransitionSchema } from "@/lib/validations/catalogue";

const transitionErrors: Record<string, string> = {
  INVALID_TRANSITION: "That status change is not allowed from the current status.",
  INSUFFICIENT_STOCK: "There is not enough stock to confirm this order. Adjust stock or cancel.",
  REASON_REQUIRED: "Choose a cancellation reason.",
  NOTE_REQUIRED: "Add a note explaining the cancellation.",
  ORDER_NOT_FOUND: "Order not found.",
};

export async function transitionOrder(payload: unknown) {
  await requireAdminAction();
  const parsed = orderTransitionSchema.safeParse(payload);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Check the status fields." };
  const client = createSupabaseAdminClient();
  const { error } = await client.rpc("transition_order", {
    p_order_id: parsed.data.orderId,
    p_status: parsed.data.status,
    p_reason: parsed.data.cancelReason ?? null,
    p_note: parsed.data.note ?? null,
  });
  if (error) {
    const known = Object.keys(transitionErrors).find((key) => error.message.includes(key));
    return { ok: false as const, error: known ? transitionErrors[known] : "Could not change the order status." };
  }
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/shop");
  revalidatePath("/");
  return { ok: true as const };
}

export async function saveOrderNote(orderId: string, note: string) {
  await requireAdminAction();
  if (note.length > 1000) return { ok: false as const, error: "Notes must be 1000 characters or fewer." };
  const client = createSupabaseAdminClient();
  const { error } = await client.rpc("set_order_note", { p_order_id: orderId, p_note: note });
  if (error) return { ok: false as const, error: "Could not save the note." };
  revalidatePath("/admin/orders");
  return { ok: true as const };
}
