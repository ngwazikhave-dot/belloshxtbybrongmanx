import { requireAdmin } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { categoryInputSchema } from "@/lib/validations/catalogue";

const categorySelect = "id,name,slug,description,image_url,sort_order,is_active,created_at";

function validationError(message: string) {
  return Response.json({ error: message }, { status: 400 });
}

export async function GET(request: Request) {
  const authorization = await requireAdmin(request);
  if ("response" in authorization) return authorization.response;

  try {
    const { data, error } = await createSupabaseAdminClient()
      .from("categories")
      .select(categorySelect)
      .order("sort_order")
      .order("name");

    if (error) throw error;
    return Response.json({ data: data ?? [] });
  } catch {
    return Response.json({ error: "Unable to load categories." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authorization = await requireAdmin(request);
  if ("response" in authorization) return authorization.response;

  const parsed = categoryInputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return validationError(parsed.error.issues[0]?.message ?? "Invalid category data.");

  try {
    const { data, error } = await createSupabaseAdminClient()
      .from("categories")
      .insert(parsed.data)
      .select(categorySelect)
      .single();

    if (error) {
      if (error.code === "23505") return Response.json({ error: "A category with that slug already exists." }, { status: 409 });
      throw error;
    }

    return Response.json({ data }, { status: 201 });
  } catch {
    return Response.json({ error: "Unable to create category." }, { status: 500 });
  }
}
