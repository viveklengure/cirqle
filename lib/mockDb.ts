import { createHash } from "crypto";
import { Job } from "@/types";

function sha256(s: string) {
  return createHash("sha256").update(s).digest("hex");
}

// Test Indian mobile numbers — plain text only here, never exposed via API
// All use +91 prefix (E.164 format)
const PHONES = [
  "+919876543210", // user[0] — test login (Karan)
  "+919876543211", // user[1] — 1st degree contact (Priya)
  "+919876543212", // user[2] — 1st degree contact (Ravi)
  "+919876543213", // user[3] — 1st degree contact (Anjali)
  "+919876543214", // user[4] — 2nd degree via user[3] (Rohit)
  "+919876543215", // user[5] — 2nd degree via user[3] (Sneha)
  "+919876543216", // user[6] (Arjun)
  "+919876543217", // user[7] (Divya)
  "+919876543218", // user[8] (Vikram)
  "+919876543219", // user[9] (Meera)
];

// Bengaluru neighbourhoods with coordinates
const BLR_LOCATIONS = [
  { city: "Bengaluru", locality: "Koramangala",  lat: 12.9279, lng: 77.6271 },
  { city: "Bengaluru", locality: "Indiranagar",  lat: 12.9784, lng: 77.6408 },
  { city: "Bengaluru", locality: "HSR Layout",   lat: 12.9116, lng: 77.6474 },
  { city: "Bengaluru", locality: "Whitefield",   lat: 12.9698, lng: 77.7500 },
  { city: "Bengaluru", locality: "Jayanagar",    lat: 12.9308, lng: 77.5838 },
  { city: "Bengaluru", locality: "Marathahalli", lat: 12.9591, lng: 77.6974 },
  { city: "Bengaluru", locality: "Bellandur",    lat: 12.9263, lng: 77.6756 },
  { city: "Bengaluru", locality: "BTM Layout",   lat: 12.9166, lng: 77.6101 },
  { city: "Bengaluru", locality: "JP Nagar",     lat: 12.9063, lng: 77.5857 },
  { city: "Bengaluru", locality: "Malleshwaram", lat: 13.0035, lng: 77.5710 },
];

export const MOCK_USERS = PHONES.map((phone, i) => ({
  id: `00000000-0000-0000-0000-00000000000${(i + 1).toString()}`,
  phone_hash: sha256(phone),
  city: BLR_LOCATIONS[i].city,
  location_lat: BLR_LOCATIONS[i].lat,
  location_lng: BLR_LOCATIONS[i].lng,
  created_at: new Date().toISOString(),
}));

// contact_hashes: user[0] → user[1,2,3]; user[3] → user[4,5]; user[1] → user[6]
export const MOCK_CONTACT_HASHES: { user_id: string; contact_hash: string }[] = [
  { user_id: MOCK_USERS[0].id, contact_hash: MOCK_USERS[1].phone_hash },
  { user_id: MOCK_USERS[0].id, contact_hash: MOCK_USERS[2].phone_hash },
  { user_id: MOCK_USERS[0].id, contact_hash: MOCK_USERS[3].phone_hash },
  { user_id: MOCK_USERS[3].id, contact_hash: MOCK_USERS[4].phone_hash },
  { user_id: MOCK_USERS[3].id, contact_hash: MOCK_USERS[5].phone_hash },
  { user_id: MOCK_USERS[1].id, contact_hash: MOCK_USERS[6].phone_hash },
];

export const MOCK_VENDORS = [
  // Electricians
  { id: "v01", name: "Ramesh Kumar", business_name: "Sharma Electricals", category: "Electrician", city: "Bengaluru", locality: "Koramangala", location_lat: 12.9300, location_lng: 77.6280, avg_rating: 4.8, hire_count: 0, phone: "9845012345", description: "Licensed electrician with 12 years experience. Wiring, panel upgrades, MCB work, fan fitting.", created_at: new Date().toISOString() },
  { id: "v02", name: "Suresh Babu",  business_name: "PowerFix Electrical", category: "Electrician", city: "Bengaluru", locality: "Indiranagar",  location_lat: 12.9790, location_lng: 77.6420, avg_rating: 4.5, hire_count: 0, phone: "9845023456", description: "Same-day electrical repairs. Short circuits, switches, inverter installation.", created_at: new Date().toISOString() },
  // Plumbers
  { id: "v03", name: "Mohammad Aslam", business_name: "Quick Fix Plumbers", category: "Plumber", city: "Bengaluru", locality: "HSR Layout", location_lat: 12.9120, location_lng: 77.6480, avg_rating: 4.6, hire_count: 0, phone: "9845034567", description: "24/7 plumbing. Pipe leaks, motor repair, bathroom fitting, drainage.", created_at: new Date().toISOString() },
  { id: "v04", name: "Ganesh Nair",    business_name: "Nair Plumbing Works", category: "Plumber", city: "Bengaluru", locality: "Jayanagar",  location_lat: 12.9310, location_lng: 77.5845, avg_rating: 4.4, hire_count: 0, phone: "9845045678", description: "Bathroom renovation, tap replacement, geyser installation. Trusted since 2010.", created_at: new Date().toISOString() },
  // Carpenters
  { id: "v05", name: "Rajesh Carpenter", business_name: "WoodCraft Bengaluru", category: "Carpenter", city: "Bengaluru", locality: "Whitefield", location_lat: 12.9700, location_lng: 77.7510, avg_rating: 4.7, hire_count: 0, phone: "9845056789", description: "Modular kitchen, wardrobe, furniture repair. Custom woodwork at best prices.", created_at: new Date().toISOString() },
  // AC Repair
  { id: "v06", name: "Ravi Cooling",  business_name: "Ravi AC Repair & Service", category: "AC Repair", city: "Bengaluru", locality: "Marathahalli", location_lat: 12.9595, location_lng: 77.6980, avg_rating: 4.9, hire_count: 0, phone: "9845067890", description: "AC installation, gas refill, deep cleaning. All brands. Same-day service.", created_at: new Date().toISOString() },
  { id: "v07", name: "CoolBreeze Services", business_name: "CoolBreeze AC", category: "AC Repair", city: "Bengaluru", locality: "Bellandur", location_lat: 12.9265, location_lng: 77.6760, avg_rating: 4.3, hire_count: 0, phone: "9845078901", description: "Split AC, window AC, cassette AC repair. Annual maintenance contracts available.", created_at: new Date().toISOString() },
  // Painters
  { id: "v08", name: "Murali Painter", business_name: "Murali Painting Works", category: "Painter", city: "Bengaluru", locality: "BTM Layout", location_lat: 12.9170, location_lng: 77.6105, avg_rating: 4.6, hire_count: 0, phone: "9845089012", description: "Interior and exterior painting. Asian Paints, Berger authorized. Waterproofing available.", created_at: new Date().toISOString() },
  // Handyman
  { id: "v09", name: "Fix-It Handy",  business_name: "Fix-It Handyman Services", category: "Handyman", city: "Bengaluru", locality: "JP Nagar", location_lat: 12.9065, location_lng: 77.5860, avg_rating: 4.2, hire_count: 0, phone: "9845090123", description: "Drilling, curtain rods, TV mounting, door locks, minor repairs. Quick and reliable.", created_at: new Date().toISOString() },
  // Landscaper
  { id: "v10", name: "Green Thumb BLR", business_name: "Green Thumb Garden Works", category: "Landscaper", city: "Bengaluru", locality: "Malleshwaram", location_lat: 13.0038, location_lng: 77.5715, avg_rating: 4.5, hire_count: 0, phone: "9845001234", description: "Garden maintenance, plant supply, terrace garden setup. Monthly contracts available.", created_at: new Date().toISOString() },
  // Deep Cleaning
  { id: "v11", name: "SparkleClean BLR", business_name: "SparkleClean Services", category: "Deep Cleaning", city: "Bengaluru", locality: "Koramangala", location_lat: 12.9285, location_lng: 77.6275, avg_rating: 4.8, hire_count: 0, phone: "9845011111", description: "Full home deep cleaning, sofa cleaning, bathroom sanitization. Eco-friendly products.", created_at: new Date().toISOString() },
  // Pest Control
  { id: "v12", name: "PestAway India",  business_name: "PestAway Pest Control", category: "Pest Control", city: "Bengaluru", locality: "Indiranagar", location_lat: 12.9786, location_lng: 77.6412, avg_rating: 4.4, hire_count: 0, phone: "9845022222", description: "Cockroach, termite, mosquito, rodent control. Annual contracts with warranty.", created_at: new Date().toISOString() },
  // Furniture Assembly
  { id: "v13", name: "AssemblePro", business_name: "AssemblePro Furniture", category: "Furniture Assembly", city: "Bengaluru", locality: "HSR Layout", location_lat: 12.9118, location_lng: 77.6476, avg_rating: 4.7, hire_count: 0, phone: "9845033333", description: "IKEA, Urban Ladder, Pepperfry, Amazon assembly. Same-day available.", created_at: new Date().toISOString() },
  { id: "v14", name: "HomeSetup BLR", business_name: "HomeSetup Services", category: "Furniture Assembly", city: "Bengaluru", locality: "Whitefield", location_lat: 12.9702, location_lng: 77.7505, avg_rating: 4.1, hire_count: 0, phone: "9845044444", description: "Flat-pack furniture, TV units, study tables, beds. Experienced and fast.", created_at: new Date().toISOString() },
  // Carpenter #2
  { id: "v15", name: "Master Carpenter", business_name: "Master Woodworks", category: "Carpenter", city: "Bengaluru", locality: "Jayanagar", location_lat: 12.9305, location_lng: 77.5842, avg_rating: 4.6, hire_count: 0, phone: "9845055555", description: "Furniture polishing, door repair, wooden flooring. 15 years in Bengaluru.", created_at: new Date().toISOString() },
];

const HINGLISH_REVIEWS = [
  "Bahut accha kaam kiya! Highly recommend karenge.",
  "Ek dum sahi time pe aaye, kaam bhi clean kiya. 5 star deserve karta hai.",
  "Theek hai service, price thoda zyada tha but kaam acha tha.",
  "Very professional. Bina kisi problem ke kaam complete kiya.",
  "Excellent work! Will hire again for sure.",
  "Bhot fast kaam kiya aur ghar saaf raha. Very happy.",
  "Price reasonable tha aur quality bhi badhiya. Thanks!",
  "Pehle try kiya tha, bahut impressed hoon. Highly recommended.",
  "Good work, on time aur polite bhi tha. Overall great experience.",
  "Zabardast kaam! Dost ko bhi refer kar diya.",
];

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

export const MOCK_HIRE_EVENTS = [
  // 1st degree: user[1] (Priya)
  { id: "h01", user_id: MOCK_USERS[1].id, vendor_id: "v01", rating: 5, review: HINGLISH_REVIEWS[0], created_at: daysAgo(14) },
  { id: "h02", user_id: MOCK_USERS[1].id, vendor_id: "v03", rating: 4, review: HINGLISH_REVIEWS[2], created_at: daysAgo(45) },
  { id: "h03", user_id: MOCK_USERS[1].id, vendor_id: "v08", rating: 5, review: HINGLISH_REVIEWS[1], created_at: daysAgo(7) },
  { id: "h04", user_id: MOCK_USERS[1].id, vendor_id: "v11", rating: 5, review: HINGLISH_REVIEWS[5], created_at: daysAgo(2) },
  // 1st degree: user[2] (Ravi)
  { id: "h05", user_id: MOCK_USERS[2].id, vendor_id: "v09", rating: 4, review: HINGLISH_REVIEWS[3], created_at: daysAgo(21) },
  { id: "h06", user_id: MOCK_USERS[2].id, vendor_id: "v10", rating: 5, review: HINGLISH_REVIEWS[6], created_at: daysAgo(60) },
  { id: "h07", user_id: MOCK_USERS[2].id, vendor_id: "v05", rating: 5, review: HINGLISH_REVIEWS[9], created_at: daysAgo(3) },
  { id: "h08", user_id: MOCK_USERS[2].id, vendor_id: "v02", rating: 4, review: HINGLISH_REVIEWS[4], created_at: daysAgo(9) },
  // 1st degree: user[3] (Anjali)
  { id: "h09", user_id: MOCK_USERS[3].id, vendor_id: "v06", rating: 5, review: HINGLISH_REVIEWS[8], created_at: daysAgo(6) },
  { id: "h10", user_id: MOCK_USERS[3].id, vendor_id: "v12", rating: 4, review: HINGLISH_REVIEWS[7], created_at: daysAgo(55) },
  // 2nd degree: user[4] (Rohit)
  { id: "h11", user_id: MOCK_USERS[4].id, vendor_id: "v02", rating: 4, review: HINGLISH_REVIEWS[3], created_at: daysAgo(10) },
  { id: "h12", user_id: MOCK_USERS[4].id, vendor_id: "v04", rating: 5, review: HINGLISH_REVIEWS[0], created_at: daysAgo(30) },
  { id: "h13", user_id: MOCK_USERS[4].id, vendor_id: "v13", rating: 4, review: HINGLISH_REVIEWS[6], created_at: daysAgo(50) },
  // 2nd degree: user[5] (Sneha)
  { id: "h14", user_id: MOCK_USERS[5].id, vendor_id: "v07", rating: 5, review: HINGLISH_REVIEWS[1], created_at: daysAgo(5) },
  { id: "h15", user_id: MOCK_USERS[5].id, vendor_id: "v14", rating: 4, review: HINGLISH_REVIEWS[4], created_at: daysAgo(8) },
  { id: "h16", user_id: MOCK_USERS[5].id, vendor_id: "v15", rating: 5, review: HINGLISH_REVIEWS[9], created_at: daysAgo(20) },
  // Others
  { id: "h17", user_id: MOCK_USERS[6].id, vendor_id: "v11", rating: 5, review: HINGLISH_REVIEWS[5], created_at: daysAgo(12) },
  { id: "h18", user_id: MOCK_USERS[6].id, vendor_id: "v05", rating: 4, review: HINGLISH_REVIEWS[2], created_at: daysAgo(25) },
  { id: "h19", user_id: MOCK_USERS[7].id, vendor_id: "v01", rating: 4, review: HINGLISH_REVIEWS[8], created_at: daysAgo(33) },
  { id: "h20", user_id: MOCK_USERS[7].id, vendor_id: "v06", rating: 5, review: HINGLISH_REVIEWS[7], created_at: daysAgo(18) },
  { id: "h21", user_id: MOCK_USERS[7].id, vendor_id: "v10", rating: 4, review: HINGLISH_REVIEWS[3], created_at: daysAgo(40) },
  { id: "h22", user_id: MOCK_USERS[8].id, vendor_id: "v12", rating: 5, review: HINGLISH_REVIEWS[6], created_at: daysAgo(15) },
  { id: "h23", user_id: MOCK_USERS[8].id, vendor_id: "v03", rating: 4, review: HINGLISH_REVIEWS[0], created_at: daysAgo(22) },
  { id: "h24", user_id: MOCK_USERS[9].id, vendor_id: "v08", rating: 5, review: HINGLISH_REVIEWS[1], created_at: daysAgo(35) },
  { id: "h25", user_id: MOCK_USERS[9].id, vendor_id: "v13", rating: 4, review: HINGLISH_REVIEWS[4], created_at: daysAgo(28) },
];

// Sample jobs for vendor dashboard demo
export const MOCK_JOBS: Job[] = [
  { id: "j01", vendor_id: "v01", customer_phone_hash: sha256("+919876543220"), customer_user_id: null, status: "completed", otp_code: null, otp_expires_at: null, vendor_lat: 12.9300, vendor_lng: 77.6280, amount: 800, payment_status: "paid", razorpay_payment_id: "pay_mock1", rating: 5, review: "Bahut accha kaam!", completed_at: daysAgo(3), created_at: daysAgo(3) },
  { id: "j02", vendor_id: "v01", customer_phone_hash: sha256("+919876543221"), customer_user_id: null, status: "otp_verified", otp_code: null, otp_expires_at: null, vendor_lat: 12.9295, vendor_lng: 77.6278, amount: null, payment_status: "unpaid", razorpay_payment_id: null, rating: null, review: null, completed_at: null, created_at: daysAgo(0) },
  { id: "j03", vendor_id: "v01", customer_phone_hash: sha256("+919876543222"), customer_user_id: null, status: "arrived", otp_code: "4782", otp_expires_at: new Date(Date.now() + 8 * 60000).toISOString(), vendor_lat: 12.9305, vendor_lng: 77.6282, amount: null, payment_status: "unpaid", razorpay_payment_id: null, rating: null, review: null, completed_at: null, created_at: daysAgo(0) },
];

// Compute vendor stats
for (const vendor of MOCK_VENDORS) {
  const events = MOCK_HIRE_EVENTS.filter((e) => e.vendor_id === vendor.id);
  vendor.hire_count = events.length;
  vendor.avg_rating = events.length
    ? parseFloat((events.reduce((s, e) => s + (e.rating ?? 0), 0) / events.length).toFixed(1))
    : 0;
}

// Runtime stores
export const runtimeHireEvents: typeof MOCK_HIRE_EVENTS = [];
export const runtimeJobs: Job[] = [...MOCK_JOBS];
export const runtimeUsers: Map<string, typeof MOCK_USERS[0]> = new Map(MOCK_USERS.map((u) => [u.phone_hash, u]));
export const runtimeContactHashes: { user_id: string; contact_hash: string }[] = [];

export function getAllHireEvents() { return [...MOCK_HIRE_EVENTS, ...runtimeHireEvents]; }
export function getAllContactHashes() { return [...MOCK_CONTACT_HASHES, ...runtimeContactHashes]; }
export function getAllJobs() { return runtimeJobs; }
