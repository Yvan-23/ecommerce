export const API_URL = "http://localhost:8081";

// A request anyone can send (login, register, forgot password)
export async function postJson(path, body) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }
  return data;
}

// A request that carries the login token (orders, payments)
export async function authJson(method, path, token, body) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || "Something went wrong");
    error.status = response.status;   // so pages can react to 401 (expired login)
    throw error;
  }
  return data;
  
}
// Upload a picture (admin only). Returns the picture's web address.
export async function uploadImage(token, file) {
  const form = new FormData();
  form.append("file", file);

  const response = await fetch(`${API_URL}/images`, {
    method: "POST",
    // No Content-Type here: the browser sets it, with the file boundary
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Could not upload the image");
  }
  return data.url;
}