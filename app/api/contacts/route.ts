import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import {
  MOCK_USERS,
  getAllContactHashes,
  runtimeContactHashes,
} from "@/lib/mockDb";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { hashes } = (await req.json()) as { hashes: string[] };
  if (!Array.isArray(hashes) || hashes.length === 0) {
    return NextResponse.json({ matched_user_ids: [] });
  }

  if (isSupabaseConfigured()) {
    const db = supabaseAdmin();
    const rows = hashes.map((h) => ({ user_id: session.id, contact_hash: h }));
    await db.from("contact_hashes").upsert(rows, { onConflict: "user_id,contact_hash", ignoreDuplicates: true });
    const { data: matched } = await db.from("users").select("id, phone_hash").in("phone_hash", hashes);
    return NextResponse.json({ matched_user_ids: (matched ?? []).map((u) => ({ id: u.id, phone_hash: u.phone_hash })) });
  }

  // Mock mode
  for (const hash of hashes) {
    const exists = getAllContactHashes().some((c) => c.user_id === session.id && c.contact_hash === hash);
    if (!exists) runtimeContactHashes.push({ user_id: session.id, contact_hash: hash });
  }
  const matched = MOCK_USERS.filter((u) => hashes.includes(u.phone_hash));
  return NextResponse.json({ matched_user_ids: matched.map((u) => ({ id: u.id, phone_hash: u.phone_hash })) });
}

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (isSupabaseConfigured()) {
    const db = supabaseAdmin();
    const { count: total } = await db.from("contact_hashes").select("*", { count: "exact", head: true }).eq("user_id", session.id);
    const { data: myHashes } = await db.from("contact_hashes").select("contact_hash").eq("user_id", session.id);
    const hashes = (myHashes ?? []).map((r) => r.contact_hash);
    const { count: matched } = await db.from("users").select("*", { count: "exact", head: true }).in("phone_hash", hashes.length > 0 ? hashes : ["__none__"]);
    return NextResponse.json({ total: total ?? 0, matched: matched ?? 0 });
  }

  // Mock mode
  const myHashes = getAllContactHashes().filter((c) => c.user_id === session.id).map((c) => c.contact_hash);
  const matched = MOCK_USERS.filter((u) => myHashes.includes(u.phone_hash)).length;
  return NextResponse.json({ total: myHashes.length, matched });
}
