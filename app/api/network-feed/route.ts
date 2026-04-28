import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { MOCK_USERS, MOCK_VENDORS, getAllHireEvents, getAllContactHashes } from "@/lib/mockDb";

function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return parseFloat((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!isSupabaseConfigured()) {
    const myHashes = getAllContactHashes().filter((c) => c.user_id === session.id).map((c) => c.contact_hash);
    const contactUsers = MOCK_USERS.filter((u) => myHashes.includes(u.phone_hash));
    const contactUserIds = new Set(contactUsers.map((u) => u.id));

    const feed = getAllHireEvents()
      .filter((h) => contactUserIds.has(h.user_id))
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5)
      .map((h) => {
        const vendor = MOCK_VENDORS.find((v) => v.id === h.vendor_id);
        const cu = contactUsers.find((u) => u.id === h.user_id);
        const distance_km = session.location_lat && session.location_lng && vendor?.location_lat && vendor?.location_lng
          ? distanceKm(session.location_lat, session.location_lng, vendor.location_lat, vendor.location_lng) : null;
        return { vendor_id: h.vendor_id, vendor_name: vendor?.name ?? "Unknown", vendor_category: vendor?.category ?? "", contact_phone_hash: cu?.phone_hash ?? null, hired_at: h.created_at, distance_km };
      });
    return NextResponse.json({ feed });
  }

  const db = supabaseAdmin();
  const { data: myHashRows } = await db.from("contact_hashes").select("contact_hash").eq("user_id", session.id);
  const contactHashes = (myHashRows ?? []).map((r) => r.contact_hash);
  const { data: contactUsers } = await db.from("users").select("id, phone_hash").in("phone_hash", contactHashes.length > 0 ? contactHashes : ["__none__"]);
  const contactUserIds = (contactUsers ?? []).map((u) => u.id);
  const { data: hires } = await db.from("hire_events").select("vendor_id, user_id, created_at").in("user_id", contactUserIds.length > 0 ? contactUserIds : ["__none__"]).order("created_at", { ascending: false }).limit(5);
  if (!hires?.length) return NextResponse.json({ feed: [] });
  const vendorIds = Array.from(new Set(hires.map((h) => h.vendor_id)));
  const { data: vendors } = await db.from("vendors").select("id, name, category, location_lat, location_lng").in("id", vendorIds);
  const feed = hires.map((h) => {
    const vendor = (vendors ?? []).find((v) => v.id === h.vendor_id);
    const cu = (contactUsers ?? []).find((u) => u.id === h.user_id);
    const distance_km = session.location_lat && session.location_lng && vendor?.location_lat && vendor?.location_lng
      ? distanceKm(session.location_lat, session.location_lng, vendor.location_lat, vendor.location_lng) : null;
    return { vendor_id: h.vendor_id, vendor_name: vendor?.name ?? "Unknown", vendor_category: vendor?.category ?? "", contact_phone_hash: cu?.phone_hash ?? null, hired_at: h.created_at, distance_km };
  });
  return NextResponse.json({ feed });
}
