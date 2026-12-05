import axios from "axios";

// One client per microservice. Paths go through the Vite proxy (see vite.config.js).
export const courseApi = axios.create({ baseURL: "/course-api/api" });
export const enrollApi = axios.create({ baseURL: "/enroll-api/api" });

const attachToken = (config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
};

// Only log out when we HAD a token and the server rejected it (expired/invalid).
// A wrong password on the login form also returns 401, and must not trigger this.
const onUnauthorized = (err) => {
  if (err.response?.status === 401 && localStorage.getItem("token")) {
    localStorage.removeItem("token");
    window.location.href = "/login";
  }
  return Promise.reject(err);
};

[courseApi, enrollApi].forEach((api) => {
  api.interceptors.request.use(attachToken);
  api.interceptors.response.use((r) => r, onUnauthorized);
});

// Turn an Axios error into a readable message.
// ASSUMPTION: Spring returns { message: "..." } on errors. Adjust if yours differs.
export function errorMessage(err, fallback = "Something went wrong. Please try again.") {
  const d = err?.response?.data;
  if (typeof d === "string" && d) return d;
  return d?.message || d?.error || fallback;
}
