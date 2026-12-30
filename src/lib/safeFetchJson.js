export async function safeFetchJson(url, options = {}) {
  let res;
  try {
    res = await fetch(url, { credentials: "include", ...options });
  } catch {
    throw new Error("Network error: Unable to reach the server. Please check your connection.");
  }

  const rawText = await res.text();
  let data = null;

  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      if (!res.ok) {
        throw new Error(`Server error (${res.status}): Received an invalid response.`);
      }
      throw new Error("Received a malformed JSON response from the server.");
    }
  }

  if (!res.ok) {
    throw new Error(
      data?.error || `Request failed with status ${res.status}.`
    );
  }

  if (!data) {
    throw new Error("Server returned an empty response.");
  }

  return data;
}
