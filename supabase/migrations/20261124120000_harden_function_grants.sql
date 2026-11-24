-- Restrict order and admin RPCs to the server-side service role.
-- Supabase's default privileges grant EXECUTE on new public functions to
-- anon and authenticated; `revoke ... from public` alone does not remove
-- those role-specific grants.

revoke all on function public.place_order(jsonb, text) from public, anon, authenticated;
grant execute on function public.place_order(jsonb, text) to service_role;

revoke all on function public.transition_order(uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.transition_order(uuid, text, text, text) to service_role;

revoke all on function public.set_order_note(uuid, text) from public, anon, authenticated;
grant execute on function public.set_order_note(uuid, text) to service_role;

revoke all on function public.admin_save_product(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.admin_save_product(uuid, jsonb) to service_role;
