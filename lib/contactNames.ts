// Client-side only — resolves phone_hash → contact name from browser contacts
// Names are NEVER sent to the server

export async function hashPhone(phone: string): Promise<string> {
  // Normalize to E.164-ish: strip non-digits, ensure leading +1 for US
  const digits = phone.replace(/\D/g, "");
  let e164: string;
  if (digits.startsWith("1") && digits.length === 11) e164 = `+${digits}`;
  else if (digits.length === 10) e164 = `+1${digits}`;
  else e164 = `+${digits}`;

  const encoder = new TextEncoder();
  const data = encoder.encode(e164);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// In-memory map: phone_hash → display name (populated from navigator.contacts or CSV)
let nameMap: Map<string, string> = new Map();

export function setNameMap(map: Map<string, string>) {
  nameMap = map;
}

export function getContactName(phoneHash: string | null): string | null {
  if (!phoneHash) return null;
  return nameMap.get(phoneHash) ?? null;
}

export function getNameMap() {
  return nameMap;
}

// Load from Web Contacts API (mobile)
export async function loadContactsFromBrowser(): Promise<{ hashes: string[]; nameMap: Map<string, string> }> {
  const contacts = await (navigator as unknown as { contacts: { select: (fields: string[], opts: object) => Promise<{ tel: string[]; name: string[] }[]> } }).contacts.select(["tel", "name"], { multiple: true });
  const map = new Map<string, string>();
  const hashes: string[] = [];

  for (const contact of contacts) {
    const name: string = contact.name?.[0] ?? "Unknown";
    for (const tel of contact.tel ?? []) {
      const hash = await hashPhone(tel);
      map.set(hash, name);
      hashes.push(hash);
    }
  }

  setNameMap(map);
  return { hashes, nameMap: map };
}

// Load from CSV (desktop fallback)
// CSV format: Name, Phone (one per line)
export async function loadContactsFromCSV(
  csvText: string
): Promise<{ hashes: string[]; nameMap: Map<string, string> }> {
  const lines = csvText.split("\n").filter(Boolean);
  const map = new Map<string, string>();
  const hashes: string[] = [];

  for (const line of lines) {
    const parts = line.split(",");
    if (parts.length < 2) continue;
    const name = parts[0].trim().replace(/^"|"$/g, "");
    const phone = parts[parts.length - 1].trim().replace(/^"|"$/g, "");
    if (!phone) continue;
    const hash = await hashPhone(phone);
    map.set(hash, name);
    hashes.push(hash);
  }

  setNameMap(map);
  return { hashes, nameMap: map };
}
