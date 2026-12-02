import { createApi } from "@reduxjs/toolkit/query/react";
import { validateAdSetTargeting } from "@/src/app/crm/dashboard/campaigns/allCampaigns/constants";
import { baseQueryWithReauth } from "@/features/api/baseApi6";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

export const leadApi = createApi({
  reducerPath: "leadApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "LeadSource",
    "LeadStatus",
    "Lead",
    "Appointment",
    "LeadScoringRule",
    "Workflow",
    "activeCampaignList",
    "GoogleAdsInstantCreation",
    "GoogleAdsAdGroupsCreation",
    "GoogleAdsAdGroupsAdsCreation",
    "LeadNote",
    "ConnectFacebook",
    "ConnectInstagram",
    "ConnectSnapchat",
    "ConnectGoogleAds",
    "SocialConnection",
    "AdConnectedAccount",
    "CampaignCreation",
    "GoogleAdsCampaignCreation",
    "GoogleAdsLoginCustomers",
    "allCampaignList",
    "GetCampaignById",
    "facebook_connection_pages",
    "scheduled_list",
    "completed_campaigns_list",
    "allCampaignListFilter",
    "googleAdsCampaignDetails",
    "googleAdsCampaignStatus",
    "SnapchatCampaignCreation",
    "GoogleAdsLoginAdvertisers",
    "snapchatCampaignAds",
    "SnapchatCampaignDetails",
  ],
  endpoints: (builder) => ({
    // ================= Lead Source =================

    leadSources: builder.query({
      query: () => ({
        url: "/api/LeadSource",
        method: "GET",
      }),
      providesTags: ["LeadSource"],
    }),

    leadSourceById: builder.query({
      query: ({ id }) => ({
        url: `/api/LeadSource/${id}`,
        method: "GET",
      }),
      providesTags: ["LeadSource"],
    }),

    leadSourceActive: builder.query({
      query: () => ({
        url: "/api/LeadSource/active",
        method: "GET",
      }),
      providesTags: ["LeadSource"],
    }),

    createLeadSource: builder.mutation({
      query: (payload) => ({
        url: "/api/LeadSource",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["LeadSource"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Lead source created successfully!",
            ar: "تم إنشاء مصدر العميل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    updateLeadSource: builder.mutation({
      query: (payload) => ({
        url: "/api/LeadSource",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["LeadSource"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Lead source updated successfully!",
            ar: "تم تحديث مصدر العميل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    deleteLeadSource: builder.mutation({
      query: ({ id }) => ({
        url: `/api/LeadSource/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["LeadSource"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Lead source deleted successfully!",
            ar: "تم حذف مصدر العميل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // ================= Lead Status =================

    leadStatus: builder.query({
      query: () => ({
        url: "/api/LeadStatus",
        method: "GET",
      }),
      providesTags: ["LeadStatus"],
    }),

    leadStatusById: builder.query({
      query: ({ id }) => ({
        url: `/api/LeadStatus/${id}`,
        method: "GET",
      }),
      providesTags: ["LeadStatus"],
    }),

    leadStatusActive: builder.query({
      query: ({ tenantId, entityId }) => ({
        url: "/api/LeadStatus/active",
        method: "GET",
        params: {
          tenantId,
          entityId,
        },
      }),
      providesTags: ["LeadStatus"],
    }),

    leadStatusDefault: builder.query({
      query: () => ({
        url: "/api/LeadStatus/default",
        method: "GET",
      }),
      providesTags: ["LeadStatus"],
    }),

    createLeadStatus: builder.mutation({
      query: (payload) => ({
        url: "/api/LeadStatus",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: payload,
      }),
      invalidatesTags: ["LeadStatus"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Lead status created successfully!",
            ar: "تم إنشاء حالة العميل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    updateLeadStatus: builder.mutation({
      query: (payload) => ({
        url: "/api/LeadStatus",
        method: "PUT",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["LeadStatus"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Lead status updated successfully!",
            ar: "تم تحديث حالة العميل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    deleteLeadStatus: builder.mutation({
      query: ({ id }) => ({
        url: `/api/LeadStatus/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["LeadStatus"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Lead status deleted successfully!",
            ar: "تم حذف حالة العميل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // ================= Lead =================

    // Get all leads
    leads: builder.query({
      query: () => ({
        url: "/api/Lead",
        method: "GET",
      }),
      providesTags: ["Lead"],
    }),

    leadAppointments: builder.query({
      query: ({ leadId }) => ({
        url: `/api/Lead/${leadId}/appointments`,
        method: "GET",
      }),
      providesTags: ["Appointment"],
    }),

    // Get lead by id
    leadById: builder.query({
      query: ({ id }) => ({
        url: `/api/Lead/${id}`,
        method: "GET",
      }),
      providesTags: ["Lead"],
    }),

    duplicateLeads: builder.query({
      query: ({ email, phone }) => ({
        url: `/api/Lead/duplicates`,
        method: "GET",
        params: {
          email,
          phone,
        },
      }),
      providesTags: ["Lead"],
    }),

    // Get leads by status
    leadsByStatus: builder.query({
      query: ({ statusId, tenantId, entityId }) => ({
        url: `/api/Lead/by-status/${statusId}`,
        method: "GET",
        params: {
          tenantId,
          entityId,
        },
      }),
      providesTags: ["Lead"],
    }),

    // Get leads by owner
    leadsByOwner: builder.query({
      query: ({ ownerId }) => ({
        url: `/api/Lead/by-owner/${ownerId}`,
        method: "GET",
      }),
      providesTags: ["Lead"],
    }),

    // paged leads (for table pagination)
    socialLeadsPaged: builder.query({
      query: (payload) => ({
        url: "/api/Lead/paged",
        method: "POST",
        body: payload,
      }),
      providesTags: ["Lead"],
    }),

    leadsPaged: builder.mutation({
      query: (payload) => ({
        url: "/api/Lead/paged",
        method: "POST",
        body: payload,
      }),
      providesTags: ["Lead"],
    }),

    // create lead
    createLead: builder.mutation({
      query: (payload) => ({
        url: "/api/Lead",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Lead"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Lead created successfully!",
            ar: "تم إنشاء العميل المحتمل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // update lead
    updateLead: builder.mutation({
      query: (payload) => ({
        url: "/api/Lead",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Lead"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Lead updated successfully!",
            ar: "تم تحديث العميل المحتمل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // delete lead
    deleteLead: builder.mutation({
      query: ({ id }) => ({
        url: `/api/Lead/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Lead"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Lead deleted successfully!",
            ar: "تم حذف العميل المحتمل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    scheduleAppointment: builder.mutation({
      query: ({ leadId, payload }) => ({
        url: `/api/Lead/${leadId}/schedule-appointment`,
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Appointment"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Appointment scheduled successfully!",
            ar: "تم جدولة الموعد بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // convert lead
    convertLead: builder.mutation({
      query: ({ leadId, ...body }) => ({
        url: `/api/Lead/${leadId}/convert`,
        method: "PUT",
        body: { leadId, ...body },
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Lead"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Lead converted successfully!",
            ar: "تم تحويل العميل المحتمل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // update lead score
    updateLeadScore: builder.mutation({
      query: ({ id, score }) => ({
        url: `/api/Lead/${id}/score`,
        method: "PUT",
        body: { score },
      }),
      invalidatesTags: ["Lead"],
    }),

    bulkImportLeads: builder.mutation({
      query: (formData) => ({
        url: "/api/Lead/import",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["Lead"],
    }),

    clinicalTimelineById: builder.query({
      query: ({ id, tenantId }) => ({
        url: `/api/Lead/${id}/clinical-timeline`,
        method: "GET",
        params: {
          tenantId,
        },
      }),
    }),

    // ================= Lead Scoring Rule =================

    // get all rules
    leadScoringRules: builder.query({
      query: () => ({
        url: "/api/LeadScoringRule",
        method: "GET",
      }),
      providesTags: ["LeadScoringRule"],
    }),

    // get by id
    leadScoringRuleById: builder.query({
      query: ({ id }) => ({
        url: `/api/LeadScoringRule/${id}`,
        method: "GET",
      }),
      providesTags: ["LeadScoringRule"],
    }),

    // create
    createLeadScoringRule: builder.mutation({
      query: (payload) => ({
        url: "/api/LeadScoringRule",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["LeadScoringRule"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Lead scoring rule created successfully!",
            ar: "تم إنشاء قاعدة تقييم العميل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // update
    updateLeadScoringRule: builder.mutation({
      query: (payload) => ({
        url: "/api/LeadScoringRule",
        method: "PUT",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["LeadScoringRule"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Lead scoring rule updated successfully!",
            ar: "تم تحديث قاعدة تقييم العميل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // delete
    deleteLeadScoringRule: builder.mutation({
      query: ({ id }) => ({
        url: `/api/LeadScoringRule/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["LeadScoringRule"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Lead scoring rule deleted successfully!",
            ar: "تم حذف قاعدة تقييم العميل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // ================= Workflow =================

    // get all workflows
    workflows: builder.query({
      query: () => ({
        url: "/api/Workflow",
        method: "GET",
      }),
      providesTags: ["Workflow"],
    }),

    // get workflow by id
    workflowById: builder.query({
      query: ({ id }) => ({
        url: `/api/Workflow/${id}`,
        method: "GET",
      }),
      providesTags: ["Workflow"],
    }),

    // get active workflows by trigger type
    workflowsByTrigger: builder.query({
      query: ({ triggerType }) => ({
        url: `/api/Workflow/active-by-trigger/${triggerType}`,
        method: "GET",
      }),
      providesTags: ["Workflow"],
    }),

    // create workflow
    createWorkflow: builder.mutation({
      query: (payload) => ({
        url: "/api/Workflow",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Workflow"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Workflow created successfully!",
            ar: "تم إنشاء سير العمل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // update workflow
    updateWorkflow: builder.mutation({
      query: (payload) => ({
        url: "/api/Workflow",
        method: "PUT",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Workflow"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Workflow updated successfully!",
            ar: "تم تحديث سير العمل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // delete workflow
    deleteWorkflow: builder.mutation({
      query: ({ id }) => ({
        url: `/api/Workflow/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Workflow"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Workflow deleted successfully!",
            ar: "تم حذف سير العمل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // toggle workflow active/inactive
    toggleWorkflow: builder.mutation({
      query: ({ id }) => ({
        url: `/api/Workflow/${id}/toggle`,
        method: "PUT",
      }),
      invalidatesTags: ["Workflow"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Workflow status updated!",
            ar: "تم تحديث حالة سير العمل!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // ================= Workflow =================

    // get all workflows
    workflows: builder.query({
      query: () => ({
        url: "/api/Workflow",
        method: "GET",
      }),
      providesTags: ["Workflow"],
    }),

    // get by id
    workflowById: builder.query({
      query: ({ id }) => ({
        url: `/api/Workflow/${id}`,
        method: "GET",
      }),
      providesTags: ["Workflow"],
    }),

    // create
    createWorkflow: builder.mutation({
      query: (payload) => ({
        url: "/api/Workflow",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Workflow"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Workflow created successfully!",
            ar: "تم إنشاء سير العمل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // update
    updateWorkflow: builder.mutation({
      query: (payload) => ({
        url: "/api/Workflow",
        method: "PUT",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Workflow"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Workflow updated successfully!",
            ar: "تم تحديث سير العمل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // delete
    deleteWorkflow: builder.mutation({
      query: ({ id }) => ({
        url: `/api/Workflow/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Workflow"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Workflow deleted successfully!",
            ar: "تم حذف سير العمل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // ================= Lead Note =================

    // Get all notes
    leadNotes: builder.query({
      query: () => ({
        url: "/api/LeadNote",
        method: "GET",
      }),
      providesTags: ["LeadNote"],
    }),

    // Get note by ID
    leadNoteById: builder.query({
      query: ({ id }) => ({
        url: `/api/LeadNote/${id}`,
        method: "GET",
      }),
      providesTags: ["LeadNote"],
    }),

    // Get notes by leadId
    leadNotesByLead: builder.query({
      query: ({ leadId }) => ({
        url: `/api/LeadNote/by-lead/${leadId}`,
        method: "GET",
      }),
      providesTags: ["LeadNote"],
    }),

    // Create note
    createLeadNote: builder.mutation({
      query: (payload) => ({
        url: "/api/LeadNote",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["LeadNote"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Lead note created successfully!",
            ar: "تم إنشاء ملاحظة العميل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Update note
    updateLeadNote: builder.mutation({
      query: (payload) => ({
        url: "/api/LeadNote",
        method: "PUT",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["LeadNote"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Lead note updated successfully!",
            ar: "تم تحديث ملاحظة العميل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Delete note
    deleteLeadNote: builder.mutation({
      query: ({ id }) => ({
        url: `/api/LeadNote/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["LeadNote"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Lead note deleted successfully!",
            ar: "تم حذف ملاحظة العميل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Pin/Unpin note
    pinLeadNote: builder.mutation({
      query: ({ id, modifiedBy }) => ({
        url: `/api/LeadNote/${id}/pin`,
        method: "PUT",
        params: { modifiedBy },
      }),
      invalidatesTags: ["LeadNote"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Lead note pin status updated!",
            ar: "تم تحديث تثبيت الملاحظة!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    //Connections Api
    addFacebookConnection: builder.mutation({
      query: (payload) => ({
        url: "/api/SocialConnection/facebook/connect",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["ConnectFacebook"],
    }),

    addInstagramConnection: builder.mutation({
      query: (payload) => ({
        url: "/api/instagram/ads/connect",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["ConnectInstagram"],
    }),

    addSnapchatConnection: builder.mutation({
      query: (payload) => ({
        url: "/api/snapchat-login/connect",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["ConnectSnapchat"],
    }),

    addGoogleAdsConnection: builder.mutation({
      query: (payload) => ({
        url: "/api/google-ads-login/connect",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: [
        "ConnectGoogleAds",
        "SocialConnection",
        "AdConnectedAccount",
      ],
    }),

    socialConnectionsList: builder.query({
      query: () => ({
        url: "/api/SocialConnection",
        method: "GET",
      }),
      providesTags: ["SocialConnection"],
    }),

    //Campaign Creation

    adConnectedAccountsList: builder.query({
      query: ({ entityId, connectionId, platform = "facebook" }) => ({
        url:
          platform.toLowerCase() === "googleads"
            ? "/api/google-ads-login/customers"
            : platform.toLowerCase() === "snapchat"
            ? `/api/snapchat-login/ad-accounts?${new URLSearchParams({
                connectionId,
                entityId,
              }).toString()}`
            : `/api/SocialConnection/facebook/${connectionId}/ad-accounts?entityId=${entityId}&limit=25`,
        method: "GET",
        ...(platform.toLowerCase() === "googleads"
          ? { params: { connectionId, entityId } }
          : {}),
      }),
      providesTags: ["AdConnectedAccount"],
    }),
    campaignCreation: builder.mutation({
      query: (payload) => ({
        url: "/api/campaign",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["CampaignCreation"],
    }),

    snapchatCampaignCreation: builder.mutation({
      query: (payload) => ({
        url: "/api/campaign/snapchat/campaigns",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["SnapchatCampaignCreation"],
    }),

    allCampaignsList: builder.query({
      query: ({
        entityId,
        connectionId,
        adAccountId,
        limit = 100,
        after,
        searchTerm = "",
      }) => ({
        url: "/api/campaign",
        params: {
          connectionId,
          entityId,
          adAccountId,
          limit,
          ...(after ? { after } : {}),
          searchTerm,
        },
        method: "GET",
      }),
      providesTags: ["allCampaignList"],
    }),

    allPlatformsCampaignsList: builder.query({
      query: ({
        platform = "all",
        entityId,
        status,
        params = {},
        state = "all",
      }) => ({
        url: "/api/platform-ads/campaigns",
        params: {
          entityId,
          platform,
          ...(status ? { status } : {}),
          state,
          pageNumber: 1,
          pageSize: 20,
          ...params,
        },
        method: "GET",
      }),
      providesTags: ["allCampaignListFilter"],
    }),

    updateCampaignStatus: builder.mutation({
      query: ({ campaignId, status }) => ({
        url: `/api/campaign/${campaignId}/status`,
        // url: `/api/campaign/${campaignId}`,
        method: "PATCH",
        body: { status },
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["allCampaignList"],
    }),
    //All Steps of campaigns Details get with this Api//
    getAllCampaignsStepsDetails: builder.query({
      query: ({ campaignId, entityId, connectionId }) => ({
        url: `/api/campaign/${campaignId}/details?connectionId=${connectionId}&entityId=${entityId}`,
        method: "GET",
      }),
      providesTags: ["GetCampaignById"],
    }),

    //get created campaign details by campaign id
    getCampaignsDetailsById: builder.query({
      query: ({ campaignId, entityId, connectionId }) => ({
        url: connectionId
          ? `/api/campaign/${campaignId}/details?connectionId=${connectionId}&entityId=${entityId}`
          : `/api/campaign/${campaignId}?entityId=${entityId}`,
        method: "GET",
      }),
      providesTags: ["GetCampaignById"],
    }),

    //Update campaign creation record by campaign id

    updateCampaignCreationById: builder.mutation({
      query: ({
        campaignId,
        entityId,
        connectionId,
        name,
        status,
        modifiedByUserId,
      }) => ({
        url: `/api/campaign/${campaignId}?connectionId=${connectionId}&entityId=${entityId}`,
        method: "PUT",
        body: {
          connectionId,
          entityId,
          campaignId,
          name,
          status,
          modifiedByUserId,
        },
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["GetCampaignById", "allCampaignList"],
    }),

    //Step 1
    facebookConnectionPages: builder.query({
      query: ({ entityId, connectionId }) => ({
        url: `/api/SocialConnection/facebook/${connectionId}/pages?entityId=${entityId}&limit=25`,
        method: "GET",
      }),
      providesTags: ["facebook_connection_pages"],
    }),

    addCampaignInstantForm: builder.mutation({
      query: (payload) => ({
        url: "/api/campaign/instant-forms",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
    }),

    addSnapchatCampaignInstantForm: builder.mutation({
      query: ({ questions, formFields, ...payload }) => ({
        url: "/api/campaign/snapchat/instant-forms",
        method: "POST",
        body: { ...payload, formFields: formFields ?? questions ?? [] },
        headers: {
          "Content-Type": "application/json",
        },
      }),
    }),

    subscribeLeadgen: builder.mutation({
      query: ({ entityId, connectionId, pageId }) => ({
        url: `/api/SocialConnection/facebook/subscribe-leadgen?entityId=${entityId}`,
        method: "POST",
        body: { connectionId, pageId },
        headers: {
          "Content-Type": "application/json",
        },
      }),
    }),
    //webhook Api
    snapchatWebHook: builder.mutation({
      query: ({ leadGenerationId, ...payload }) => ({
        url: `/api/campaign/snapchat/instant-forms/${encodeURIComponent(
          leadGenerationId
        )}/webhook`,
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
    }),

    //public profile Api
    snapchatPublicProfile: builder.query({
      query: ({ organizationId, connectionId, entityId }) => ({
        url: `/api/snapchat-login/organizations/${encodeURIComponent(
          organizationId
        )}/public-Profiles`,
        method: "GET",
        params: { connectionId, entityId },
      }),
    }),

    //Snapchat

    //Update instant campaign
    updateInstantCampaign: builder.mutation({
      query: (payload) => ({
        url: `/api/campaign/instant-forms/${payload.formId}?connectionId=${payload.connectionId}&entityId=${payload.entityId}`,
        method: "PUT",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["GetCampaignById", "allCampaignList"],
    }),

    //Step 2
    addCampaignAdSets: builder.mutation({
      queryFn: async (payload, _api, _extraOptions, baseQuery) => {
        const message = validateAdSetTargeting(payload.targeting);
        if (message) return { error: { status: 400, data: { message } } };
        return baseQuery({
          url: "/api/campaign/ad-sets",
          method: "POST",
          body: payload,
          headers: {
            "Content-Type": "application/json",
          },
        });
      },
    }),

    addSnapchatCampaignSquad: builder.mutation({
      query: (payload) => ({
        url: "/api/campaign/snapchat/ad-squads",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
    }),
    // change snapchat campaign bulk status

    updateBulkStatusSnapchat: builder.mutation({
      query: ({ connectionId, entityId, ...payload }) => ({
        url: "/api/campaign/snapchat/campaigns/bulk-status",
        params: { connectionId, entityId },
        method: "PUT",
        body: { connectionId, entityId, ...payload },
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: [
        "allCampaignListFilter",
        "allCampaignList",
        "activeCampaignList",
        "scheduled_list",
      ],
    }),

    //Update ad sets
    updateCampaignAdSets: builder.mutation({
      queryFn: async (payload, _api, _extraOptions, baseQuery) => {
        if (payload.targeting) {
          const message = validateAdSetTargeting(payload.targeting);
          if (message) return { error: { status: 400, data: { message } } };
        }
        return baseQuery({
          url: `/api/campaign/ad-sets/${payload.adSetId}?connectionId=${payload.connectionId}&entityId=${payload.entityId}`,
          method: "PUT",
          body: payload,
          headers: {
            "Content-Type": "application/json",
          },
        });
      },
      invalidatesTags: ["GetCampaignById", "allCampaignList"],
    }),

    //Step 3
    createAdCreative: builder.mutation({
      query: (payload) => ({
        url: "/api/campaign/ad-creatives",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
    }),

    snapchatAdCreative: builder.mutation({
      query: (payload) => ({
        url: "/api/campaign/snapchat/creatives",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
    }),

    //SnapchatMediaTypeApi
    snapchatMediaType: builder.mutation({
      query: (payload) => ({
        url: "/api/campaign/snapchat/media",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
    }),
    //SnapchatUplodmediaApi
    snapchatUploadMedia: builder.mutation({
      query: ({ mediaId, formData }) => ({
        url: `/api/campaign/snapchat/media/${encodeURIComponent(
          mediaId
        )}/upload`,
        method: "POST",
        body: formData,
      }),
    }),

    // getSnapchatApiMediaApi

    getSnapchatUploadMedia: builder.mutation({
      query: ({ mediaId, ...payload }) => ({
        url: `/api/campaign/snapchat/media/${mediaId}`,
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
    }),

    //Update ad creative
    updateAdCreativeCampaign: builder.mutation({
      query: (payload) => ({
        url: `/api/campaign/ad-creatives/${payload.creativeId}?connectionId=${payload.connectionId}&entityId=${payload.entityId}`,
        method: "PUT",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["GetCampaignById", "allCampaignList"],
    }),

    //step 4
    uploadCampaignImage: builder.mutation({
      query: (payload) => ({
        url: "/api/campaign/images",
        method: "POST",
        body: payload,
      }),
    }),

    //Update ad campaign
    updateAdsCampaign: builder.mutation({
      query: (payload) => ({
        url: `/api/campaign/ads/${payload.adsId}?connectionId=${payload.connectionId}&entityId=${payload.entityId}`,
        method: "PUT",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["GetCampaignById", "allCampaignList"],
    }),

    snapchatCampaignAds: builder.mutation({
      query: (payload) => ({
        url: "/api/campaign/snapchat/ads",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["snapchatCampaignAds"],
    }),

    createCampaignAds: builder.mutation({
      query: (payload) => ({
        url: "/api/campaign/ads",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["allCampaignList"],
    }),

    activeConnectedAccounts: builder.query({
      query: ({ entityId }) => ({
        url: `/api/SocialConnection/connected-accounts/${entityId}`,
        method: "GET",
      }),
      providesTags: ["SocialConnection"],
    }),

    getInstagramAccountDetails: builder.query({
      query: ({ entityId, connectionId, pageId }) => ({
        url: `/api/instagram/ads/pages/${pageId}/instagram-account?connectionId=${connectionId}&entityId=${entityId}`,
        method: "GET",
      }),
      providesTags: ["facebook_connection_pages"],
    }),
    getScheduledCampaignList: builder.query({
      query: ({ entityId, connectionId, params }) => ({
        url: "/api/campaign/ad-sets/scheduled",
        params: {
          entityId,
          ...(connectionId ? { connectionId } : {}),
          ...params,
        },
        method: "GET",
      }),
      providesTags: ["scheduled_list"],
    }),
    getCompletedCampaignList: builder.query({
      query: ({ entityId, connectionId, ...params }) => ({
        url: "/api/campaign/ad-sets/completed",
        params: {
          ...params,
          entityId,
          ...(connectionId ? { connectionId } : {}),
        },
        method: "GET",
      }),
      providesTags: ["completed_campaigns_list"],
    }),

    activeCampaignsList: builder.query({
      query: ({
        entityId,
        connectionId,
        status,
        searchTerm = "",
        pageNumber,
        pageSize,
      }) => ({
        url: `/api/campaign/by-status`,
        method: "GET",
        params: {
          connectionId,
          entityId,
          status,
          searchTerm,
          pageNumber,
          pageSize,
        },
      }),
      providesTags: ["activeCampaignList"],
    }),

    bulkCampaignStatus: builder.mutation({
      query: ({
        campaignId,
        entityId,
        connectionId,
        status,
        modifiedByUserId,
      }) => ({
        url: `/api/campaign/${campaignId}/bulk-status`,
        params: {
          connectionId,
          entityId,
          status,
          modifiedBy: modifiedByUserId,
        },
        method: "PUT",
      }),
      invalidatesTags: [
        "allCampaignListFilter",
        "allCampaignList",
        "activeCampaignList",
        "scheduled_list",
      ],
    }),

    getScheduledCampaignList: builder.query({
      query: ({ entityId, connectionId, params }) => ({
        url: "/api/campaign/ad-sets/scheduled",
        params: {
          entityId,
          ...(connectionId ? { connectionId } : {}),
          ...params,
        },
        method: "GET",
      }),
      providesTags: ["scheduled_list"],
    }),
    googleAdsCampaignCreation: builder.mutation({
      query: (payload) => ({
        url: "/api/campaign/google-ads/campaigns",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["GoogleAdsCampaignCreation"],
    }),

    googleAdsLoginAdvertisers: builder.query({
      query: ({ entityId, connectionId }) => ({
        url: "/api/google-ads-login/advertisers",
        method: "GET",
        params: { entityId, connectionId },
      }),
      providesTags: ["GoogleAdsLoginAdvertisers"],
    }),

    // step 1
    googleAdsInstantFormsCreation: builder.mutation({
      query: (payload) => ({
        url: "/api/campaign/google-ads/instant-forms",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["GoogleAdsInstantCreation"],
    }),
    //googleAdsWeb hook api
    googleAdsWebHook: builder.mutation({
      query: (payload) => ({
        url: "/api/campaign/google-ads/leads/webhook",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["GoogleAdsWebhook"],
    }),

    // step 2
    googleAdsAdGroupCreation: builder.mutation({
      query: (payload) => ({
        url: "/api/campaign/google-ads/ad-groups",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["GoogleAdsAdGroupsCreation"],
    }),

    // step 3
    googleAdsAdGroupAdsCreation: builder.mutation({
      query: (payload) => ({
        url: "/api/campaign/google-ads/ad-group-ads",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["GoogleAdsAdGroupsAdsCreation"],
    }),

    //refresh token api

    googleAdsRefreshToken: builder.mutation({
      query: (payload) => ({
        url: "/api/google-ads-login/refresh-token",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: (result) =>
        result?.success === true ? ["SocialConnection"] : [],
    }),
    disconnectSocialAccounts: builder.mutation({
      query: (payload) => ({
        url: "/api/MarketingConnection/Disconnect",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: [
        "SocialConnection",
        "AdConnectedAccount",
        "allCampaignListFilter",
      ],
    }),
    reconnectsSocialAccounts: builder.mutation({
      query: (payload) => ({
        url: "/api/MarketingConnection/Reconnect",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: [
        "SocialConnection",
        "AdConnectedAccount",
        "allCampaignListFilter",
      ],
    }),
    // Snapchat campaigns details Api
    snapchatCampaignDetails: builder.query({
      query: ({ campaignId, connectionId, entityId }) => ({
        url: `/api/campaign/snapchat/campaigns/${campaignId}/details?connectionId=${connectionId}&entityId=${entityId}`,
        method: "GET",
      }),
      providesTags: ["SnapchatCampaignDetails"],
    }),

    // update snapchat instant form
    updateSnapchatInstantForm: builder.mutation({
      query: (payload) => ({
        url: `/api/campaign/snapchat/instant-forms/${payload.formId}?connectionId=${payload.connectionId}&entityId=${payload.entityId}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Lead", "SnapchatCampaignDetails"],
    }),

    // update Snapchat Campaign

    updateSnapchatCampaign: builder.mutation({
      query: (payload) => ({
        url: `/api/campaign/snapchat/campaigns/${payload.campaignId}?connectionId=${payload.connectionId}&entityId=${payload.entityId}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: [
        "Lead",
        "SnapchatCampaignDetails",
        "GetCampaignById",
        "allCampaignList",
        "allCampaignListFilter",
      ],
    }),
    // update snapchat ad squad
    updateSnapchatAdSquad: builder.mutation({
      query: (payload) => ({
        url: `/api/campaign/snapchat/ad-squads/${payload.adSquadId}?connectionId=${payload.connectionId}&entityId=${payload.entityId}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Lead", "SnapchatCampaignDetails"],
    }),

    // update snapchat creatives
    updateSnapchatCreatives: builder.mutation({
      query: (payload) => ({
        url: `/api/campaign/snapchat/creatives/${payload.creativeId}?connectionId=${payload.connectionId}&entityId=${payload.entityId}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Lead", "SnapchatCampaignDetails"],
    }),

    // update snapchat ads
    updateSnapchatAds: builder.mutation({
      query: (payload) => ({
        url: `/api/campaign/snapchat/ads/${payload.adId}?connectionId=${payload.connectionId}&entityId=${payload.entityId}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: [
        "Lead",
        "SnapchatCampaignDetails",
        "allCampaignList",
        "allCampaignListFilter",
      ],
    }),

    // Google ads campaign details api

    googloeAdsCampaignDetails: builder.query({
      query: ({ campaignId, connectionId, entityId }) => ({
        url: `/api/campaign/google-ads/campaigns/${campaignId}/details?connectionId=${connectionId}&entityId=${entityId}`,
        method: "GET",
      }),
      providesTags: ["googleAdsCampaignDetails"],
    }),

    // update google ads campaigns
    updateGoogleAdsCampaigns: builder.mutation({
      query: (payload) => ({
        url: `/api/campaign/google-ads/campaigns/${payload.campaignId}?connectionId=${payload.connectionId}&entityId=${payload.entityId}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: [
        "Lead",
        "googleAdsCampaignDetails",
        "allCampaignList",
        "allCampaignListFilter",
      ],
    }),

    // step 1 google ads update

    updateGoogleAdsInstant: builder.mutation({
      query: (payload) => ({
        url: `/api/campaign/google-ads/instant-forms/${payload.formId}?connectionId=${payload.connectionId}&entityId=${payload.entityId}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Lead", "googleAdsCampaignDetails"],
    }),

    //Step 2 google ads update
    updateGoogleAdGroups: builder.mutation({
      query: (payload) => ({
        url: `/api/campaign/google-ads/ad-groups/${payload?.adGroupId}?connectionId=${payload.connectionId}&entityId=${payload.entityId}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Lead", "googleAdsCampaignDetails"],
    }),
    // step 3 google ads campaign
    updateGoogleAds: builder.mutation({
      query: (payload) => ({
        url: `/api/campaign/google-ads/ads/${payload?.adId}?connectionId=${payload.connectionId}&entityId=${payload.entityId}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Lead", "googleAdsCampaignDetails"],
    }),

    // update active inactive googleads campaign
    updateGoogleAdsStatus: builder.mutation({
      query: (payload) => ({
        url: `/api/campaign/google-ads/campaigns/${payload.campaignId}/status?connectionId=${payload.connectionId}&entityId=${payload.entityId}&status=${payload?.status}&modifiedBy=${payload.modifiedBy}`,
        method: "PUT",
      }),
      invalidatesTags: [
        "Lead",
        "googleAdsCampaignStatus",
        "allCampaignListFilter",
      ],
    }),
  }),
});

export const {
  // lead source
  useLeadSourcesQuery,
  useLeadSourceByIdQuery,
  useLeadSourceActiveQuery,
  useCreateLeadSourceMutation,
  useUpdateLeadSourceMutation,
  useDeleteLeadSourceMutation,

  // lead status
  useLeadStatusQuery,
  useLeadStatusByIdQuery,
  useLeadStatusActiveQuery,
  useLeadStatusDefaultQuery,
  useCreateLeadStatusMutation,
  useUpdateLeadStatusMutation,
  useDeleteLeadStatusMutation,

  // lead
  useLeadsQuery,
  useLeadByIdQuery,
  useLeadAppointmentsQuery,
  useLeadsByStatusQuery,
  useLeadsByOwnerQuery,
  useLeadsPagedMutation,
  useSocialLeadsPagedQuery,
  useCreateLeadMutation,
  useUpdateLeadMutation,
  useDeleteLeadMutation,
  useScheduleAppointmentMutation,
  useConvertLeadMutation,
  useUpdateLeadScoreMutation,
  useLazyDuplicateLeadsQuery,
  useBulkImportLeadsMutation,
  useClinicalTimelineByIdQuery,

  // lead scoring rule
  useLeadScoringRulesQuery,
  useLeadScoringRuleByIdQuery,
  useCreateLeadScoringRuleMutation,
  useUpdateLeadScoringRuleMutation,
  useDeleteLeadScoringRuleMutation,

  // workflow
  useWorkflowsQuery,
  useWorkflowByIdQuery,
  useCreateWorkflowMutation,
  useUpdateWorkflowMutation,
  useDeleteWorkflowMutation,

  // lead notes
  useLeadNotesQuery,
  useLeadNoteByIdQuery,
  useLeadNotesByLeadQuery,
  useCreateLeadNoteMutation,
  useUpdateLeadNoteMutation,
  useDeleteLeadNoteMutation,
  usePinLeadNoteMutation,

  // Social Account Connections

  useAddFacebookConnectionMutation,
  useAddInstagramConnectionMutation,
  useAddSnapchatConnectionMutation,
  useAddGoogleAdsConnectionMutation,
  useSocialConnectionsListQuery,

  //Campaign creation
  useAdConnectedAccountsListQuery,
  useCampaignCreationMutation,
  useAllCampaignsListQuery,
  // List from database of all campaigns
  useAllPlatformsCampaignsListQuery,
  useUpdateCampaignStatusMutation,
  //All Campaigns details Api
  useGetAllCampaignsStepsDetailsQuery,
  //CampaignCreationDetails by campaign Id
  useGetCampaignsDetailsByIdQuery,
  useUpdateCampaignCreationByIdMutation,

  //Step 1
  useFacebookConnectionPagesQuery,
  useAddCampaignInstantFormMutation,
  useAddSnapchatCampaignInstantFormMutation,
  useSnapchatWebHookMutation,
  useSubscribeLeadgenMutation,
  useUpdateInstantCampaignMutation,

  //Step 2
  useAddCampaignAdSetsMutation,
  useUpdateCampaignAdSetsMutation,
  useAddSnapchatCampaignSquadMutation,

  //Step 3
  useCreateAdCreativeMutation,
  useUploadCampaignImageMutation,
  useUpdateAdCreativeCampaignMutation,
  useSnapchatAdCreativeMutation,
  useSnapchatPublicProfileQuery,
  useSnapchatMediaTypeMutation,
  useSnapchatUploadMediaMutation,

  //Step 4
  useCreateCampaignAdsMutation,
  useUpdateAdsCampaignMutation,
  useSnapchatCampaignAdsMutation,

  // Active platform connected Accounts

  useActiveConnectedAccountsQuery,

  //getInstagramAccountDetails
  useGetInstagramAccountDetailsQuery,

  //ScheduledCampaignList
  useGetScheduledCampaignListQuery,

  //Completed Campaigns List
  useGetCompletedCampaignListQuery,

  //Active Campaigns Api
  useActiveCampaignsListQuery,

  //Change Bulk campaign status
  useBulkCampaignStatusMutation,
  useUpdateBulkStatusSnapchatMutation,

  //snapchat campaign creation
  useSnapchatCampaignCreationMutation,
  useSnapchatCampaignDetailsQuery,
  useUpdateSnapchatCampaignMutation,
  useUpdateSnapchatInstantFormMutation,
  useUpdateSnapchatAdSquadMutation,
  useUpdateSnapchatCreativesMutation,
  useUpdateSnapchatAdsMutation,

  //GoogleAds Creation
  useGoogleAdsCampaignCreationMutation,
  useGoogleAdsLoginAdvertisersQuery,
  useGoogleAdsInstantFormsCreationMutation,
  useGoogleAdsAdGroupCreationMutation,
  useGoogleAdsAdGroupAdsCreationMutation,
  useGoogleAdsWebHookMutation,
  useGoogleAdsRefreshTokenMutation,

  //Disconnect Campaigns
  useDisconnectSocialAccountsMutation,
  useReconnectsSocialAccountsMutation,

  //Google Ads campaign details and update api's
  useGoogloeAdsCampaignDetailsQuery,
  useUpdateGoogleAdsCampaignsMutation,
  useUpdateGoogleAdsInstantMutation,
  useUpdateGoogleAdGroupsMutation,
  useUpdateGoogleAdsMutation,
  useUpdateGoogleAdsStatusMutation,
} = leadApi;
