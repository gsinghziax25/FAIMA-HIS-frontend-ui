'use client'
import FormMaster from '@/components/formbuilder/FormMaster';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { useT } from "@/lib/i18n/useT";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

const EntityPage = () => {
    const router = useRouter();
    const t = useT("dashboard");
    const form3Ref = useRef(null);
    const [form3Key, setForm3Key] = useState(0);
    const patientForm = [

        // -----------------------------------------
        // 🔹 PERSONAL DETAILS
        // ----------------------------------------- 

        { name: "enitty_name", label: t("receptionist.entity.fields.name"), type: "text", placeholder: t("receptionist.entity.fields.namePlaceholder"), gridCols: 1, required: true, },
        { name: "entity_type", label: t("receptionist.entity.fields.type"), type: "text", placeholder: t("receptionist.entity.fields.typePlaceholder"), gridCols: 1 },

        {
            name: "tenantId",
            label: t("receptionist.entity.fields.tenant"),
            type: "select", required: true,
            placeholder: t("receptionist.entity.fields.tenantPlaceholder"),
            gridCols: 1,
            options: [
                { label: "Fortis", value: "fortis" },
                { label: "Fortis Chandigarh", value: "fortisChandigarh" },
            ]
        },
        { name: "isEcative", label: t("receptionist.entity.fields.isActive"), type: "radio", options: [{ label: t("common.yes"), value: 'yes' }, { label: t("common.no"), value: 'no' }], defaultValue: 'yes', gridCols: 1 },

    ];


    const handleTab3Submit = async () => {
        const valid = await form3Ref.current?.validate();
        if (!valid) {
            handleApiError(t("receptionist.entity.validation"));
            return;
        }
        console.log('Tab 4 -  Entity Creation:', form3Ref.current?.getValues());
        setForm3Key(prev => prev + 1);
        handleApiSuccess(t("receptionist.entity.created"));
    };
    return (
        <>
            <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-80px)] mt-18 w-full">
                <div className="flex gap-3 justify-end items-center">
                    {/* <Link
                        href="/dashboard/receptionist/userCreation"
                        className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
                    >
                        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 w-5 h-5" />
                        Back
                    </Link> */}

                    <Link
                        href="/dashboard"
                        className="my-5 flex items-center gap-2 group duration-300
                            hover:text-(--primary-red)"
                    >
                        <GiExitDoor className="transition-transform group-hover:-translate-x-1 w-5 h-5" />
                        {t("receptionist.entity.exit")}
                    </Link>
                </div>
                <h1 className="text-2xl font-bold mb-6">{t("receptionist.entity.title")}</h1>

                <div className="border-0 shadow-lg pt-0 ">
                    <Card className="border-2 border-primary shadow-lg pt-0">
                        <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
                            <CardTitle className="text-2xl">{t("receptionist.entity.cardTitle")}</CardTitle>
                            <CardDescription>
                                {t("receptionist.entity.cardDescription")}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="px-0">
                            <FormMaster
                                key={form3Key}
                                ref={form3Ref}
                                fields={patientForm}
                                onSubmit={handleTab3Submit}
                                title=""
                                actions={<>
                                    <Button
                                        type="button"
                                        variant="dangerOutline"
                                        onClick={() => form3Ref.current?.reset()}
                                    >
                                        {t("common.reset")}
                                    </Button>

                                    {/* <Button
                                                                       type="button"
                                                                       variant="outline"
                                                                       onClick={() => router.push("/dashboard/receptionist/serviceCreation")}
                                                                   >
                                                                       Cancel
                                                                   </Button> */}

                                    <Button type="submit" variant="danger">
                                        {t("receptionist.entity.save")}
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

export default EntityPage;