"use client"

import React, { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useForm, Controller } from "react-hook-form"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import CustomSwitch from "@/components/ui/CustomSwitch"

import { IoArrowBack } from "react-icons/io5"
import { useT } from "@/lib/i18n/useT"
import TiptapEditor from "@/components/reuseableComponents/Editor"
import { useCreateEmailTemplateMutation, useEmailTemplateByIdQuery, useUpdateEmailTemplateMutation } from "@/features/api/emailTemplateApi"


const CreateEmailTemplatePage = () => {
  const t = useT("crm")
  const router = useRouter()
  const searchParams = useSearchParams();
  const emailTemplateId = searchParams.get("emailTemplateId");
  const isEdit = !!emailTemplateId;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      templateName: "",
      subject: "",
      category: "",
      bodyHtml: "",
      bodyText: "",
      isActive: true,
    },
  })

  const { data, isLoading } = useEmailTemplateByIdQuery({ id: emailTemplateId }, { skip: !emailTemplateId })
  const emailTempalteData = data?.data || [];

  const [createEmailTemplate, { isLoading: isCreating }] = useCreateEmailTemplateMutation();
  const [updateEmailTemplate, { isLoading: isUpdating }] = useUpdateEmailTemplateMutation();

  useEffect(() => {
    if (isEdit && emailTempalteData) {
      reset(emailTempalteData);
    }
  }, [emailTempalteData, isEdit]);

  const getUserData = () => {
    try {
      const raw = localStorage.getItem("hisuser");
      if (!raw) return {};

      const parsed = JSON.parse(raw);
      const user = parsed?.userData?.user || {};

      return {
        tenantId: user.tenantId || "",
        entityId: user.selectedEntityId || "",
        ownerId: user.id || user.nameid || "",
        ownerName: user.userName || user.firstname || "",
        userId: user.id || user.nameid || "",
      };
    } catch {
      return {};
    }
  };

  const onSubmit = async (data) => {
    const user = getUserData();
    const now = new Date().toISOString();

    const basePayload = {
      tenantId: user.tenantId,
      entityId: user.entityId,
      templateName: data.templateName,
      subject: data.subject,
      bodyHtml: data.bodyHtml,
      bodyText: data.bodyText,
      category: data.category,
      isActive: data.isActive,
      isDelete: false,
    }

    try {
      if (isEdit) {
        const payload = {
          id: emailTemplateId,
          ...basePayload,
          modifyOn: now,
          modifyBy: user.userId,
        }
        await updateEmailTemplate(payload).unwrap()
      } else {
        await createEmailTemplate({
          ...basePayload,
          createdOn: now,
          createdBy: user.userId
        }).unwrap();
      }
      router.push("/crm/dashboard/settings/email-templates");
    } catch (error) {
      console.error("Failed to save email template:", error);
    }
  }

  return (
    <div className="p-4 w-full">
      {/* Back */}
      <button
        type="button"
        onClick={() => router.back()}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4 transition-colors cursor-pointer"
      >
        <IoArrowBack size={16} className="rtl:rotate-180" />
        {t("common.back")}
      </button>

      {/* Page Title */}
      <h1 className="text-2xl font-bold text-[#152B40] mb-6">{t("settingsD.emailTemplateForm.title")}</h1>

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Card */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm space-y-6">

          {/* Template Name */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              {t("settingsD.emailTemplateForm.templateName")} <span className="text-red-500">*</span>
            </label>
            <Input
              placeholder={t("settingsD.emailTemplateForm.templateNamePlaceholder")}
              className="max-w-sm"
              {...register("templateName", { required: t("settingsD.emailTemplateForm.validation.templateName") })}
            />
            {errors.templateName && (
              <p className="text-xs text-red-500 mt-1">{errors.templateName.message}</p>
            )}
          </div>

          {/* Subject & Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">
                {t("settingsD.emailTemplateForm.subject")} <span className="text-red-500">*</span>
              </label>
              <Input
                placeholder={t("settingsD.emailTemplateForm.subjectPlaceholder")}
                {...register("subject", { required: t("settingsD.emailTemplateForm.validation.subject") })}
              />
              {errors.subject && (
                <p className="text-xs text-red-500 mt-1">{errors.subject.message}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">
                {t("settingsD.emailTemplateForm.category")}
              </label>
              <Input placeholder={t("settingsD.emailTemplateForm.categoryPlaceholder")} {...register("category")} />
            </div>
          </div>

          {/* Email Body */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              {t("settingsD.emailTemplateForm.emailBody")} <span className="text-red-500">*</span>
            </label>

            <Controller
              name="bodyHtml"
              control={control}
              rules={{ required: t("settingsD.emailTemplateForm.validation.emailBody") }}
              render={({ field }) => (
                <TiptapEditor
                  value={field.value}
                  onChange={({ bodyHtml, bodyText }) => {
                    field.onChange(bodyHtml)
                    setValue("bodyText", bodyText)
                  }}
                />
              )}
            />

            {errors.bodyHtml && (
              <p className="text-xs text-red-500 mt-1">
                {errors.bodyHtml.message}
              </p>
            )}
          </div>

          {/* Active Toggle */}
          {isEdit && (
            <div className="flex items-center gap-3 pb-4 cursor-pointer">
              <label className="text-sm font-medium text-gray-700 cursor-pointer" htmlFor="isActive">
                {t("settingsD.emailTemplateForm.active")}:
              </label>
              <Controller
                name="isActive"
                control={control}
                render={({ field }) => (
                  <input
                    id="isActive"
                    type="checkbox"
                    checked={!!field.value}      // ensures boolean
                    onChange={(e) => field.onChange(e.target.checked)} // update RHF state
                    className="w-4 h-4 accent-red-500 cursor-pointer rounded border-gray-300 focus:ring focus:ring-red-300"
                  />
                )}
              />
            </div>
          )}

        </div>

        {/* Footer Buttons */}
        <div className="flex justify-center gap-4 mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
          >
            {t("common.cancel")}
          </Button>
          <Button type="submit" variant="danger">
            {t("settingsD.emailTemplateForm.saveTemplate")}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default CreateEmailTemplatePage
