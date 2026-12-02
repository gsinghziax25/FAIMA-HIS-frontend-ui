import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseQuery";

export const faceRecognitionApi = createApi({
  reducerPath: "faceRecognitionApi",

  baseQuery: async (args, api, extraOptions) => {
    const faceArgs = {
      ...args,
      url: `${process.env.NEXT_PUBLIC_FACE_AI_URL}${args.url}`,
    };

    return baseQueryWithReauth(faceArgs, api, extraOptions);
  },

  tagTypes: ["FaceRecognition"],

  endpoints: (builder) => ({
    registerFace: builder.mutation({
      query: (body) => ({
        url: "/api/HIS/user-registration/",
        method: "POST",
        body,
      }),
    }),

    recognizeFace: builder.mutation({
      query: (body) => ({
        url: "/api/HIS/user-recognition/",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  useRegisterFaceMutation,
  useRecognizeFaceMutation,
} = faceRecognitionApi;