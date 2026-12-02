import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { getStoredUser, isTokenExpired } from '@/utils/jwt';
import { setUser, logout } from '@/features/slices/authSlice';
import { handleApiError } from '@/utils/apiErrorHandler';

const rawBaseQuery = fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_BACKEND_URL3,
    prepareHeaders: (headers) => {
        if (typeof window !== 'undefined') {
            const stored = getStoredUser();
            if (stored?.userData?.access && !isTokenExpired(stored?.userData?.access)) {
                headers.set('Authorization', `Bearer ${stored?.userData?.access}`);
            }
        }
        return headers;
    },
});

export const baseQueryWithReauth = async (args, api, extraOptions) => {
    let result = await rawBaseQuery(args, api, extraOptions);

    // Handle expired token (401)
    if (result?.error?.status === 401) {
        const stored = getStoredUser();

        if (stored?.refresh && !isTokenExpired(stored.refresh)) {
            const refreshResult = await rawBaseQuery(
                {
                    url: `/api/auth/token/refresh/`,
                    method: "POST",
                    body: { refresh: stored.refresh },
                },
                api,
                extraOptions
            );

            if (refreshResult?.data?.access) {
                const newUser = { ...stored, access: refreshResult.data.access };
                api.dispatch(setUser(newUser));
                // retry original query
                result = await rawBaseQuery(args, api, extraOptions);
            } else {
                api.dispatch(logout());
            }
        } else {
            api.dispatch(logout());
        }
    }

    const skipErrorToast =
        typeof args === "object" && args?.skipErrorToast;

    // ✅ Handle API-level errors (HTTP or Business)
    // if (result?.error) {
    //     handleApiError(result.error, "Something went wrong", "حدث خطأ ما");
    // } else if (result?.data?.success === false || result?.data?.status >= 400) {
    //     handleApiError(result.data, "Something went wrong", "حدث خطأ ما");
    // }

    if (!skipErrorToast) {
        if (result?.error) {
            handleApiError(result.error);
        } else if (
            result?.data?.success === false ||
            result?.data?.status >= 400
        ) {
            handleApiError(result.data);
        }
    }

    return result;
};

