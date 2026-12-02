import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { getStoredUser, isTokenExpired } from '@/utils/jwt';
import { setUser, logout } from '@/features/slices/authSlice';
import { handleApiError } from '@/utils/apiErrorHandler';

const rawBaseQuery = fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_BACKEND_URL2,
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

    const silent = extraOptions?.silent;
    const silentStatuses = extraOptions?.silentStatuses ?? [];

    // if (result?.error || result?.data?.success === false) {
    //     console.groupCollapsed(`[API error] ${api.endpoint}`);
    //     console.log({
    //         url: typeof args === "string" ? args : args?.url,
    //         status: result.error?.status,
    //         originalStatus: result.error?.originalStatus,
    //         body: result.error?.data ?? result.data,
    //         extraOptions,
    //     });
    //     console.groupEnd();
    // }

    // ✅ Handle API-level errors (HTTP or Business)
    if (result?.error) {
        if (!silent || !silentStatuses.includes(result.error.status)) {
            handleApiError(result.error, "Something went wrong", "حدث خطأ ما");
        }
    } else if (result?.data?.success === false || result?.data?.status >= 400) {
        // force it to behave like an error
        handleApiError(result.data, "Something went wrong", "حدث خطأ ما");
    }

    return result;
};

