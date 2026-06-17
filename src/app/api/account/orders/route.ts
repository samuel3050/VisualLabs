import { NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

// Returns the signed-in customer's orders. The user is resolved from the
// Supabase auth session cookie; orders are matched on customer_email and
// read with the service client (orders are not publicly readable via RLS).
export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const service = createServiceClient();
  const { data, error } = await service
    .from("orders")
    .select("id, status, total, created_at, items")
    .eq("customer_email", user.email)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    return NextResponse.json({ error: "Could not load orders" }, { status: 500 });
  }

  return NextResponse.json({ orders: data ?? [] });
}
