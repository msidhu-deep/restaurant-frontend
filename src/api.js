// api.js - one helper for every request to the backend
const API = "http://localhost:5000/api";

export async function api(path, method = "GET", body) {
  const token = localStorage.getItem("token");

  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = "Bearer " + token;
  }

  const res = await fetch(API + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();

  // token expired - send the user to login
  if (res.status === 401 && token) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  }

  if (!res.ok) {
    throw new Error(data.error || "Something went wrong");
  }
  return data;
}
//===============Done==========================