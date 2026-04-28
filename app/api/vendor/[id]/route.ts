import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { MOCK_VENDORS, MOCK_USERS, getAllHireEvents, getAllContactHashes } from "@/lib/mockDb";

function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return parseFloat((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!isSupabaseConfigured()) {
    const vendor = MOCK_VENDORS.find((v) => v.id === params.id);
    if (!vendor) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const myHashes = getAllContactHashes().filter((c) => c.user_id === session.id).map((c) => c.contact_hash);
    const contactUsers = MOCK_USERS.filter((u) => myHashes.includes(u.phone_hash));
    const contactUserIds = new Set(contactUsers.map((u) => u.id));

    const allHires = getAllHireEvents()
      .filter((h) => h.vendor_id === params.id)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .map((h) => {
        const cu = contactUsers.find((u) => u.id === h.user_id);
        return { ...h, is_contact: contactUserIds.has(h.user_id), contact_phone_hash: cu?.phone_hash ?? null };
      });

    const contactHires = allHires.filter((h) => h.is_contact);
    const degree = contactHires.length > 0 ? 1 : 3;
    const distance_km = session.location_lat && session.location_lng && vendor.location_lat && vendor.location_lng
      ? distanceKm(session.location_lat, session.location_lng, vendor.location_lat, vendor.location_lng) : null;

    return NextResponse.json({ vendor, allHires, contactHires, degree, distance_km });
  }

  const db = supabaseAdmin();
  const { data: vendor } = await db.from("vendors").select("*").eq("id", params.id).single();
  if (!vendor) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { data: allHiresRaw } = await db.from("hire_events").select("*").eq("vendor_id", params.id).order("created_at", { ascending: false });
  const { data: myHashRows } = await db.from("contact_hashes").select("contact_hash").eq("user_id", session.id);
  const contactHashes = (myHashRows ?? []).map((r) => r.contact_hash);
  const { data: contactUsers } = await db.from("users").select("id, phone_hash").in("phone_hash", contactHashes.length > 0 ? contactHashes : ["__none__"]);
  const contactUserIds = new Set((contactUsers ?? []).map((u) => u.id));
  const allHires = (allHiresRaw ?? []).map((h) => {
    const cu = (contactUsers ?? []).find((u) => u.id === h.user_id);
    return { ...h, is_contact: contactUserIds.has(h.user_id), contact_phone_hash: cu?.phone_hash ?? null };
  });
  const contactHires = allHires.filter((h) => h.is_contact);
  const degree = contactHires.length > 0 ? 1 : 3;
  const distance_km = session.location_lat && session.location_lng && vendor.location_lat && vendor.location_lng
    ? distanceKm(session.location_lat, session.location_lng, vendor.location_lat, vendor.location_lng) : null;
  return NextResponse.json({ vendor, allHires, contactHires, degree, distance_km });
}
