const BASE = "/api";

async function request(method: string, path: string, body?: any, attempt = 0): Promise<any> {
  try {
    const res = await fetch(`${BASE}${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: body ? JSON.stringify(body) : undefined,
    });

    // Retry on 502/503/504 — server starting up or proxy error
    if ((res.status === 502 || res.status === 503 || res.status === 504) && attempt < 3) {
      await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
      return request(method, path, body, attempt + 1);
    }

    const text = await res.text();
    let data: any;
    try { data = JSON.parse(text); }
    catch { throw new Error(`Server error (${res.status})`); }

    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  } catch (err: any) {
    // Retry on network-level errors (ECONNRESET, ECONNREFUSED)
    if (attempt < 3) {
      const msg = err.message || "";
      const isNetworkErr = msg.includes("fetch") || msg.includes("network") ||
                           msg.includes("Failed") || msg === "Load failed";
      if (isNetworkErr) {
        await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
        return request(method, path, body, attempt + 1);
      }
    }
    throw err;
  }
}

export const api = {
  get:    (path: string)            => request("GET",    path),
  post:   (path: string, body: any) => request("POST",   path, body),
  put:    (path: string, body: any) => request("PUT",    path, body),
  patch:  (path: string, body: any) => request("PATCH",  path, body),
  delete: (path: string)            => request("DELETE", path),
};
