import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { VendorWithTrust } from "@/types";
import { MOCK_USERS, MOCK_VENDORS, getAllHireEvents, getAllContactHashes } from "@/lib/mockDb";

function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return parseFloat((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}

function rankVendors(
  vendors: any[], // eslint-disable-line @typescript-eslint/no-explicit-any
  contactHashes: string[],
  allContactHashes: { user_id: string; contact_hash: string }[],
  allUsers: { id: string; phone_hash: string }[],
  allHireEvents: { vendor_id: string; user_id: string; created_at: string }[],
  userLat: number,
  userLng: number,
  radius: number
): VendorWithTrust[] {
  const firstDegreeUsers = allUsers.filter((u) => contactHashes.includes(u.phone_hash));
  const firstDegreeIds = new Set(firstDegreeUsers.map((u) => u.id));

  const firstHires = allHireEvents.filter((h) => firstDegreeIds.has(h.user_id));
  const firstMap = new Map<string, { matched_user_id: string; hired_at: string }>();
  for (const h of firstHires) {
    if (!firstMap.has(h.vendor_id)) firstMap.set(h.vendor_id, { matched_user_id: h.user_id, hired_at: h.created_at });
  }

  const secondHashes = allContactHashes
    .filter((c) => firstDegreeIds.has(c.user_id))
    .map((c) => c.contact_hash)
    .filter((h) => !contactHashes.includes(h));

  const secondDegreeIds = new Set(
    allUsers.filter((u) => secondHashes.includes(u.phone_hash)).map((u) => u.id)
  );

  const secondMap = new Map<string, { matched_user_id: string; hired_at: string }>();
  for (const h of allHireEvents.filter((h) => secondDegreeIds.has(h.user_id))) {
    if (!secondMap.has(h.vendor_id) && !firstMap.has(h.vendor_id))
      secondMap.set(h.vendor_id, { matched_user_id: h.user_id, hired_at: h.created_at });
  }

  return vendors
    .map((v): VendorWithTrust => {
      const distance_km =
        v.location_lat && v.location_lng ? distanceKm(userLat, userLng, v.location_lat, v.location_lng) : null;
      if (firstMap.has(v.id)) return { ...v, degree: 1, ...firstMap.get(v.id)!, distance_km };
      if (secondMap.has(v.id)) return { ...v, degree: 2, ...secondMap.get(v.id)!, distance_km };
      return { ...v, degree: 3, matched_user_id: null, hired_at: null, distance_km };
    })
    .filter((v) => v.distance_km === null || v.distance_km <= radius)
    .sort((a, b) => {
      if (a.degree !== b.degree) return a.degree - b.degree;
      if (a.distance_km !== null && b.distance_km !== null) return a.distance_km - b.distance_km;
      return b.avg_rating - a.avg_rating;
    });
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") ?? "";
  const q = searchParams.get("q") ?? "";
  // Default to Bengaluru
  const userLat = parseFloat(searchParams.get("lat") ?? "") || (session.location_lat ?? 12.9716);
  const userLng = parseFloat(searchParams.get("lng") ?? "") || (session.location_lng ?? 77.5946);
  const radius = parseFloat(searchParams.get("radius") ?? "15");

  if (!isSupabaseConfigured()) {
    const myHashes = getAllContactHashes().filter((c) => c.user_id === session.id).map((c) => c.contact_hash);
    let vendors = MOCK_VENDORS;
    if (category) vendors = vendors.filter((v) => v.category === category);
    else if (q) vendors = vendors.filter((v) => v.category.toLowerCase().includes(q.toLowerCase()) || v.name.toLowerCase().includes(q.toLowerCase()) || (v.business_name ?? "").toLowerCase().includes(q.toLowerCase()));
    const result = rankVendors(vendors, myHashes, getAllContactHashes(), MOCK_USERS, getAllHireEvents(), userLat, userLng, radius);
    return NextResponse.json({ vendors: result });
  }

  const db = supabaseAdmin();
  const { data: myHashRows } = await db.from("contact_hashes").select("contact_hash").eq("user_id", session.id);
  const contactHashes = (myHashRows ?? []).map((r) => r.contact_hash);
  const { data: allUsers } = await db.from("users").select("id, phone_hash");
  const { data: allContactHashRows } = await db.from("contact_hashes").select("user_id, contact_hash");
  const { data: allHireEvents } = await db.from("hire_events").select("vendor_id, user_id, created_at");
  let vendorQuery = db.from("vendors").select("*");
  if (category) vendorQuery = vendorQuery.eq("category", category);
  else if (q) vendorQuery = vendorQuery.ilike("name", `%${q}%`);
  const { data: vendors } = await vendorQuery;
  const result = rankVendors(vendors ?? [], contactHashes, allContactHashRows ?? [], allUsers ?? [], allHireEvents ?? [], userLat, userLng, radius);
  return NextResponse.json({ vendors: result });
}
