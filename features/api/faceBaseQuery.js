import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { getStoredUser, isTokenExpired } from "@/utils/jwt";

export const faceBaseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_FACE_AI_URL,

  prepareHeaders: (headers) => {
    const stored = getStoredUser();

    if (
      stored?.userData?.access &&
      !isTokenExpired(stored.userData.access)
    ) {
      headers.set(
        "Authorization",
        `Bearer ${stored.userData.access}`
      );
    }

    headers.set("Content-Type", "application/json");

    return headers;
  },
});