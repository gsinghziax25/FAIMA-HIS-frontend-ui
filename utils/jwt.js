import { jwtDecode } from "jwt-decode";

export const getStoredUser = () => {
  if (typeof window === "undefined") return null;
  try {
    const user = localStorage.getItem("hisuser");
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error("Error parsing stored user:", error);
    return null;
  }
};

export const saveUser = (data) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("hisuser", JSON.stringify(data));
  } catch (error) {
    console.error("Error saving user:", error);
  }
};

export const clearUser = () => {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem("hisuser");
  } catch (error) {
    console.error("Error clearing user:", error);
  }
};

export const isTokenExpired = (token) => {
  if (!token) return true;
  try {
    const decoded = jwtDecode(token);
    return decoded.exp < Date.now() / 1000;
  } catch {
    return true;
  }
};
