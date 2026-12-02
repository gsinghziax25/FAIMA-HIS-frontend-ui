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
    useServiceProviderDiscountMappingByIdQuery,
    useServiceProviderDiscountMappingPostMutation,
    useServiceProviderDiscountMappingPutMutation,
    useServiceDiscountMappingQuery,
    useDiscountMasterQuery
} from '@/features/api/serviceCreationApi';
import { useDoctorsQuery } from '@/features/api/doctorApi';
import { useSubServiceMasterQuery } from '@/features/api/serviceMaster';
import { getStoredUser } from '@/utils/jwt';
import { jwtDecode } from 'jwt-decode';
import { useT } from "@/lib/i18n/useT";

const ProviderDiscountCreatePage = () => {
    const t = useT("provider");
    const router = useRouter();
    const form3Ref = useRef(null);
    const [form3Key, setForm3Key] = useState(0);
    const searchParams = useSearchParams();
    const id = searchParams.get("id");
    const { data: providerDiscountById } = useServiceProviderDiscountMappingByIdQuery({ id }, { skip: !id });
    const [providerDiscountPost] = useServiceProviderDiscountMappingPostMutation();
    const [providerDiscountPut] = useServiceProviderDiscountMappingPutMutation();
    const { data: providers } = useDoctorsQuery();
    const { data: serviceDiscounts } = useServiceDiscountMappingQuery();
    const { data: discounts } = useDiscountMasterQuery();
    const { data: subServices } = useSubServiceMasterQuery();
    
    const isEditMode = Boolean(id);
    const providerDiscountData = providerDiscountById?.data;

    const providerOptions = providers?.data?.map(p => ({
        label: p.providerName,
        value: p.id,
    })) || [];

    // Create lookup maps for discounts and subservices
    const discountsMap = discounts?.data?.reduce((acc, d) => {
        acc[d.id] = d.discountName;
        return acc;
    }, {}) || {};

    const subServicesMap = subServices?.data?.reduce((acc, s) => {
        acc[s.id] = s.subServiceName;
        return acc;
    }, {}) || {};

    // Build service discount options with proper labels
    const serviceDiscountOptions = serviceDiscounts?.data?.map(sd => {
        const discountName = discountsMap[sd.discountId] || t("providerDiscountCreation.form.unknownDiscount");
        const subServiceName = subServicesMap[sd.subServiceId] || t("providerDiscountCreation.form.unknownService");
        return {
            label: `${discountName} - ${subServiceName}`,
            value: sd.id,
        };
    }) || [];

    useEffect(() => {
        if (isEditMode && providerDiscountData === undefined) return;

        if (isEditMode && !providerDiscountData) {
            router.push("/dashboard/providerDiscountCreation");
        }
    }, [isEditMode, providerDiscountData, router]);

    const providerDiscountForm = [
        {
            name: "providerId",
            label: t("providerDiscountCreation.form.provider"),
            type: "select",
            required: true, 
            gridCols: 1,
            options: providerOptions,
            placeholder: t("providerDiscountCreation.form.providerPlaceholder")
        },
        {
            name: "discountServiceId",
            label: t("providerDiscountCreation.form.serviceDiscountMapping"),
            type: "select",
            required: true, 
            gridCols: 1,
            options: serviceDiscountOptions,
            placeholder: t("providerDiscountCreation.form.serviceDiscountPlaceholder"),
            onChange: (value) => {
                // Find the selected service discount mapping
                const selectedMapping = serviceDiscounts?.data?.find(sd => sd.id === value);
                if (selectedMapping) {
                    // Get the discount master data
                    const discountId = selectedMapping.discountId;
                    const discount = discounts?.data?.find(d => d.id === discountId);
                    
                    if (discount) {
                        // Auto-fill the form with discount data
                        form3Ref.current?.setValue('discountRate', discount.discountRate || 0);
                        form3Ref.current?.setValue('discountAmount', discount.maxDiscountAmount || 0);
                    }
                }
            }
        },
        {
            name: "discountRate",
            label: t("providerDiscountCreation.form.discountRate"),
            type: "number",
            required: false, 
            gridCols: 1,
        },
        {
            name: "discountAmount",
            label: t("providerDiscountCreation.form.discountAmount"),
            type: "number",
            required: false,
            gridCols: 1,
        },
        {
            name: "isActive",
            label: t("providerDiscountCreation.form.isActive"),
            type: "radio",
            required: true, 
            gridCols: 1, 
            defaultValue: 'yes',
            options: [{ label: t("common.yes"), value: 'yes' }, { label: t("common.no"), value: 'no' }],
        },
        {
            name: "isDelete",
            label: t("providerDiscountCreation.form.isDelete"),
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
                id: providerDiscountData.id,
                providerId: formValues.providerId,
                discountServiceId: formValues.discountServiceId,
                discountRate: formValues.discountRate ? parseFloat(formValues.discountRate) : 0,
                discountAmount: formValues.discountAmount ? parseFloat(formValues.discountAmount) : 0,
                isActive: formValues.isActive === 'yes',
                isDelete: formValues.isDelete === 'yes',
                tenantId: tenantId,
                entityId: entityId,
                createdBy: providerDiscountData.createdBy,
                createdOn: providerDiscountData.createdOn,
                modifyBy: currentUserId,
                modifyOn: currentDateTime,
            };
            console.log('PUT Payload:', JSON.stringify(payload, null, 2));
            await providerDiscountPut({ payload });
        } else {
            const payload = {
                providerId: formValues.providerId,
                discountServiceId: formValues.discountServiceId,
                discountRate: formValues.discountRate ? parseFloat(formValues.discountRate) : 0,
                discountAmount: formValues.discountAmount ? parseFloat(formValues.discountAmount) : 0,
                isActive: formValues.isActive === 'yes',
                isDelete: formValues.isDelete === 'yes',
                tenantId: tenantId,
                entityId: entityId,
                createdBy: currentUserId,
                createdOn: currentDateTime,
            };
            console.log('POST Payload:', JSON.stringify(payload, null, 2));
            await providerDiscountPost({ payload });
        }

        router.push("/dashboard/providerDiscountCreation");
    };

    return (
        <>
            <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
                <div className="flex gap-3 justify-between items-center">
                    <Link
                        href="/dashboard/providerDiscountCreation"
                        className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
                    >
                        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
                        {t("common.back")}
                    </Link>
                </div>
                <h1 className="text-2xl font-bold mb-6 text-primary">{t("providerDiscountCreation.create.formTitle")}</h1>

                <div className="border-0 shadow-lg pt-0 ">
                    <Card className="border-2 border-primary shadow-lg pt-0">
                        <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
                            <CardTitle className="text-2xl text-primary">
                                {isEditMode ? t("providerDiscountCreation.create.updateTitle") : t("providerDiscountCreation.create.createTitle")}
                            </CardTitle>

                            <CardDescription>
                                {t("providerDiscountCreation.create.description")}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="px-0">
                            <FormMaster
                                key={isEditMode ? id : form3Key}
                                ref={form3Ref}
                                fields={providerDiscountForm}
                                initialValues={
                                    isEditMode && providerDiscountData
                                        ? {
                                            providerId: providerDiscountData.providerId,
                                            discountServiceId: providerDiscountData.discountServiceId,
                                            discountRate: providerDiscountData.discountRate,
                                            discountAmount: providerDiscountData.discountAmount,
                                            isActive: providerDiscountData.isActive ? 'yes' : 'no',
                                            isDelete: providerDiscountData.isDelete ? 'yes' : 'no',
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
                                        onClick={() => router.push("/dashboard/providerDiscountCreation")}
                                    >
                                        {t("common.cancel")}
                                    </Button>
                                    <Button type="submit" variant="danger">
                                        {isEditMode ? t("providerDiscountCreation.create.updateButton") : t("providerDiscountCreation.create.saveButton")}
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

export default ProviderDiscountCreatePage;
