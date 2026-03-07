const GHL_API_KEY = process.env.GHL_API_KEY || "";
const GHL_LOCATION_ID = process.env.GHL_LOCATION_ID || "";
const GHL_BASE_URL = "https://services.leadconnectorhq.com";

export interface GHLContactPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  locationId: string;
  tags?: string[];
  customField?: Record<string, string>;
}

export interface GHLContactResponse {
  contact: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
}

async function ghlFetch(path: string, options: RequestInit = {}) {
  const res = await fetch(`${GHL_BASE_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${GHL_API_KEY}`,
      "Content-Type": "application/json",
      Version: "2021-07-28",
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GHL API error ${res.status}: ${body}`);
  }

  return res.json();
}

export async function createContact(data: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  tags?: string[];
}): Promise<GHLContactResponse> {
  const payload: GHLContactPayload = {
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    phone: data.phone,
    locationId: GHL_LOCATION_ID,
    tags: data.tags || ["credit-repair-client"],
  };

  return ghlFetch("/contacts/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function upsertContact(data: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  tags?: string[];
}): Promise<GHLContactResponse> {
  // GHL upsert: search by email first, update if exists, create if not
  try {
    const searchRes = await ghlFetch(
      `/contacts/search/duplicate?locationId=${GHL_LOCATION_ID}&email=${encodeURIComponent(data.email)}`
    );

    if (searchRes.contact?.id) {
      // Update existing contact
      const updated = await ghlFetch(`/contacts/${searchRes.contact.id}`, {
        method: "PUT",
        body: JSON.stringify({
          firstName: data.firstName,
          lastName: data.lastName,
          phone: data.phone,
          tags: data.tags || ["credit-repair-client"],
        }),
      });
      return updated;
    }
  } catch {
    // Contact not found, create new
  }

  return createContact(data);
}
