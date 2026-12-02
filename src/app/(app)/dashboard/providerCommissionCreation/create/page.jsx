'use client'
import FormMaster from '@/components/formbuilder/FormMaster';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { 
    useServiceCommissionProviderMappingByIdQuery,
    useServiceCommissionProviderMappingPostMutation,
    useServiceCommissionProviderMappingPutMutation,
    useServiceCommissionMappingQuery,
    useCommissionMasterQuery
} from '@/features/api/serviceCreationApi';
import { useDoctorsQuery } from '@/features/api/doctorApi';
import { useSubServiceMasterQuery } from '@/features/api/serviceMaster';
import { getStoredUser } from '@/utils/jwt';
import { jwtDecode } from 'jwt-decode';
import { useT } from "@/lib/i18n/useT";

const ProviderCommissionCreatePage = () => {
    const t = useT("provider");
    const router = useRouter();
    const form3Ref = useRef(null);
    const [form3Key, setForm3Key] = useState(0);
    const searchParams = useSearchParams();
    const id = searchParams.get("id");
    const { data: providerCommissionById } = useServiceCommissionProviderMappingByIdQuery({ id }, { skip: !id });
    const [providerCommissionPost] = useServiceCommissionProviderMappingPostMutation();
    const [providerCommissionPut] = useServiceCommissionProviderMappingPutMutation();
    const { data: providers } = useDoctorsQuery();
    const { data: serviceCommissions } = useServiceCommissionMappingQuery();
    const { data: commissions } = useCommissionMasterQuery();
    const { data: subServices } = useSubServiceMasterQuery();
    
    const isEditMode = Boolean(id);
    const providerCommissionData = providerCommissionById?.data;

    const providerOptions = providers?.data?.map(p => ({
        label: p.providerName,
        value: p.id,
    })) || [];

    // Create lookup maps for commissions and subservices
    const commissionsMap = commissions?.data?.reduce((acc, c) => {
        acc[c.id] = c.commissionName;
        return acc;
    }, {}) || {};

    const subServicesMap = subServices?.data?.reduce((acc, s) => {
        acc[s.id] = s.subServiceName;
        return acc;
    }, {}) || {};

    // Build service commission options with proper labels
    const serviceCommissionOptions = serviceCommissions?.data?.map(sc => {
        const commissionName = commissionsMap[sc.commissionId] || t("providerCommissionCreation.form.unknownCommission");
        const subServiceName = subServicesMap[sc.subServiceId] || t("providerCommissionCreation.form.unknownService");
        return {
            label: `${commissionName} - ${subServiceName}`,
            value: sc.id,
        };
    }) || [];

    useEffect(() => {
        if (isEditMode && providerCommissionData === undefined) return;

        if (isEditMode && !providerCommissionData) {
            router.push("/dashboard/providerCommissionCreation");
        }
    }, [isEditMode, providerCommissionData, router]);

    const providerCommissionForm = [
        {
            name: "providerId",
            label: t("providerCommissionCreation.form.provider"),
            type: "select",
            required: true, 
            gridCols: 1,
            options: providerOptions,
            placeholder: t("providerCommissionCreation.form.providerPlaceholder")
        },
        {
            name: "serviceCommissionMappingId",
            label: t("providerCommissionCreation.form.serviceCommissionMapping"),
            type: "select",
            required: true, 
            gridCols: 1,
            options: serviceCommissionOptions,
            placeholder: t("providerCommissionCreation.form.serviceCommissionPlaceholder"),
            onChange: (value) => {
                // Find the selected service commission mapping
                const selectedMapping = serviceCommissions?.data?.find(sc => sc.id === value);
                if (selectedMapping) {
                    // Get the commission master data
                    const commissionId = selectedMapping.commissionId;
                    const commission = commissions?.data?.find(c => c.id === commissionId);
                    
                    if (commission) {
                        // Auto-fill the form with commission data
                        form3Ref.current?.setValue('commissionRate', commission.commissionRate || 0);
                        form3Ref.current?.setValue('commissionValue', commission.commissionValue || 0);
                        form3Ref.current?.setValue('minCommissionAmount', commission.minCommissionAmount || 0);
                        form3Ref.current?.setValue('maxCommissionAmount', commission.maxCommissionAmount || 0);
                    }
                }
            }
        },
        {
            name: "commissionRate",
            label: t("providerCommissionCreation.form.commissionRate"),
            type: "number",
            required: false, 
            gridCols: 1,
        },
        {
            name: "commissionValue",
            label: t("providerCommissionCreation.form.commissionValue"),
            type: "number",
            required: false,
            gridCols: 1,
        },
        {
            type: "number",
            name: "minCommissionAmount",
            label: t("providerCommissionCreation.form.minCommissionAmount"),
            required: false,
            gridCols: 1,
        },
        {
            type: "number",
            name: "maxCommissionAmount",
            label: t("providerCommissionCreation.form.maxCommissionAmount"),
            required: false,
            gridCols: 1,
        },
        {
            name: "isActive",
            label: t("providerCommissionCreation.form.isActive"),
            type: "radio",
            required: true, 
            gridCols: 1, 
            defaultValue: 'yes',
            options: [{ label: t("common.yes"), value: 'yes' }, { label: t("common.no"), value: 'no' }],
        },
        {
            name: "isDelete",
            label: t("providerCommissionCreation.form.isDelete"),
            type: "radio",
            required: true, 
            gridCols: 1, 
            defaultValue: 'no',
            options: [{ label: t("common.yes"), value: 'yes' }, { label: t("common.no"), value: 'no' }],
        },
    ];

    const handleTab3Submit = async () => {
        const valid = await form3Ref.current?.validate();
        if (!valid) return;

        const formValues = form3Ref.current.getValues();

        const storedUser = getStoredUser();
        let decodedToken = null;
        if (storedUser?.userData?.access) {
            try {
                decodedToken = jwtDecode(storedUser.userData.access);
            } catch (error) {
                console.error('Error decoding token:', error);
            }
        }

        const userObj = storedUser?.userData?.user || decodedToken;
        const currentUserId = userObj?.id || userObj?.nameid || userObj?.sub || null;
        const entityId = userObj?.selectedEntityId || userObj?.SelectedEntityId || null;
        const tenantId = userObj?.tenantId || userObj?.TenantId || null;
        const currentDateTime = new Date().toISOString();

        if (isEditMode) {
            const payload = {
                id: providerCommissionData.id,
                providerId: formValues.providerId,
                serviceCommissionMappingId: formValues.serviceCommissionMappingId,
                commissionRate: formValues.commissionRate ? parseFloat(formValues.commissionRate) : 0,
                commissionValue: formValues.commissionValue ? parseFloat(formValues.commissionValue) : 0,
                minCommissionAmount: formValues.minCommissionAmount ? parseFloat(formValues.minCommissionAmount) : 0,
                maxCommissionAmount: formValues.maxCommissionAmount ? parseFloat(formValues.maxCommissionAmount) : 0,
                isActive: formValues.isActive === 'yes',
                isDelete: formValues.isDelete === 'yes',
                tenantId: tenantId,
                entityId: entityId,
                createdBy: providerCommissionData.createdBy,
                createdOn: providerCommissionData.createdOn,
                modifyBy: currentUserId,
                modifyOn: currentDateTime,
            };
            console.log('PUT Payload:', JSON.stringify(payload, null, 2));
            await providerCommissionPut({ payload });
        } else {
            const payload = {
                providerId: formValues.providerId,
                serviceCommissionMappingId: formValues.serviceCommissionMappingId,
                commissionRate: formValues.commissionRate ? parseFloat(formValues.commissionRate) : 0,
                commissionValue: formValues.commissionValue ? parseFloat(formValues.commissionValue) : 0,
                minCommissionAmount: formValues.minCommissionAmount ? parseFloat(formValues.minCommissionAmount) : 0,
                maxCommissionAmount: formValues.maxCommissionAmount ? parseFloat(formValues.maxCommissionAmount) : 0,
                isActive: formValues.isActive === 'yes',
                isDelete: formValues.isDelete === 'yes',
                tenantId: tenantId,
                entityId: entityId,
                createdBy: currentUserId,
                createdOn: currentDateTime,
            };
            console.log('POST Payload:', JSON.stringify(payload, null, 2));
            await providerCommissionPost({ payload });
        }

        router.push("/dashboard/providerCommissionCreation");
    };

    return (
        <>
            <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
                <div className="flex gap-3 justify-between items-center">
                    <Link
                        href="/dashboard/providerCommissionCreation"
                        className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
                    >
                        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
                        {t("common.back")}
                    </Link>


                </div>
                <h1 className="text-2xl font-bold mb-6">{t("providerCommissionCreation.create.formTitle")}</h1>

                <div className="border-0 shadow-lg pt-0 ">
                    <Card className="border-2 border-primary shadow-lg pt-0">
                        <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
                            <CardTitle className="text-2xl">
                                {isEditMode ? t("providerCommissionCreation.create.updateTitle") : t("providerCommissionCreation.create.createTitle")}
                            </CardTitle>

                            <CardDescription>
                                {t("providerCommissionCreation.create.description")}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="px-0">
                            <FormMaster
                                key={isEditMode ? id : form3Key}
                                ref={form3Ref}
                                fields={providerCommissionForm}
                                initialValues={
                                    isEditMode && providerCommissionData
                                        ? {
                                            providerId: providerCommissionData.providerId,
                                            serviceCommissionMappingId: providerCommissionData.serviceCommissionMappingId,
                                            commissionRate: providerCommissionData.commissionRate,
                                            commissionValue: providerCommissionData.commissionValue,
                                            minCommissionAmount: providerCommissionData.minCommissionAmount,
                                            maxCommissionAmount: providerCommissionData.maxCommissionAmount,
                                            isActive: providerCommissionData.isActive ? 'yes' : 'no',
                                            isDelete: providerCommissionData.isDelete ? 'yes' : 'no',
                                        }
                                        : undefined
                                }


                                onSubmit={handleTab3Submit}
                                title=""
                                actions={<>
                                    {!isEditMode && (
                                        <Button
                                            type="button"
                                            variant="dangerOutline"
                                            onClick={() => form3Ref.current?.reset()}
                                        >
                                            {t("common.reset")}
                                        </Button>
                                    )}

                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => router.push("/dashboard/providerCommissionCreation")}
                                    >
                                        {t("common.cancel")}
                                    </Button>
                                    <Button type="submit" variant="danger">
                                        {isEditMode ? t("providerCommissionCreation.create.updateButton") : t("providerCommissionCreation.create.saveButton")}
                                    </Button>

                                </>}
                            />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    )
}

export default ProviderCommissionCreatePage;