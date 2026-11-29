
const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://typemaster-api-sqkw.onrender.com/api"
).replace(/\/+$/, "");

export const apiRequest = async (endpoint, options = {}) => {
  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  const normalizedEndpoint = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;

  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let response;

  try {
    response = await fetch(`${API_URL}${normalizedEndpoint}`, {
      ...options,
      headers,
    });
  } catch (error) {
    console.error("API connection error:", error);

    throw new Error(
      "Unable to connect to the server. Please check your internet connection or try again later."
    );
  }

  const contentType = response.headers.get("content-type") || "";

  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof data === "object" && data !== null
        ? data.message || "Something went wrong"
        : data || "Something went wrong";

    throw new Error(message);
  }

  return data;
};
