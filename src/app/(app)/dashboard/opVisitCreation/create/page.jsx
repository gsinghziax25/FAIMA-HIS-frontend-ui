'use client'
import FormMaster from '@/components/formbuilder/FormMaster';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { useT } from '@/lib/i18n/useT';

const OPVisitCreatePage = () => {
    const t = useT("opd");
    const router = useRouter();
    const form3Ref = useRef(null);
    const [form3Key, setForm3Key] = useState(0);
    const searchParams = useSearchParams();
    const id = searchParams.get("diagnosisId");
    // const { data: subServiceMasterByIdData } = useSubServiceMasterByIdQuery({ id }, { skip: !id });

    const isEditMode = Boolean(id);


    const opVisitForm = [
        {
            name: "patient",
            label: t("opVisit.form.patient"),
            type: "select",
            required: true, gridCols: 1,
            options: [{ label: t("opVisit.options.patient"), value: "patient" }, { label: t("opVisit.options.guest"), value: "guest" }],
        },
        {
            name: "appointment",
            label: t("opVisit.form.appointment"),
            type: "select",
            required: true, gridCols: 1,
            options: [{ label: t("opVisit.options.appointment"), value: "appointment" }, { label: t("opVisit.options.walkIn"), value: "walk-in" }],
        },

        {
            name: "visitNumber",
            label: t("opVisit.form.visitNumber"),
            type: "number",
            required: true, gridCols: 1,
        },
        {
            name: "visitDate",
            label: t("opVisit.form.visitDate"),
            type: "date",
            required: true, gridCols: 1,
        },
        {
            name: "provider",
            label: t("opVisit.form.provider"),
            type: "select",
            required: true, gridCols: 1,
            options: [{ label: "Dr. John", value: "Dr. John" },
            { label: "Dr. Smith", value: "Dr. Smith" }],
        },
        {
            name: "departmentId",
            label: t("opVisit.form.department"),
            type: "select",
            required: true, gridCols: 1,
            options: [{ label: t("opVisit.options.department"), value: "department" }],
        },
        {
            name: "visitStatus",
            label: t("opVisit.form.visitStatus"),
            type: "select",
            required: true, gridCols: 1,
            options: [{ label: t("opVisit.options.new"), value: "new" }, { label: t("opVisit.options.old"), value: "old" }],
        },
        {
            name: "reasonForVisit",
            label: t("opVisit.form.reasonForVisit"),
            type: "text",
            required: true, gridCols: 1,
        },

        {
            name: "isActive",
            label: t("opVisit.form.isActive"),
            type: "radio",
            required: true, gridCols: 1, defaultValue: 'yes',
            options: [{ label: t("common.yes"), value: 'yes' }, { label: t("common.no"), value: 'no' }],
        },
        {
            name: "isDelete",
            label: t("opVisit.form.isDelete"),
            type: "radio",
            required: true, gridCols: 1, defaultValue: 'no',
            options: [{ label: t("common.yes"), value: 'yes' }, { label: t("common.no"), value: 'no' }],
        },
        {
            name: "notes",
            label: t("opVisit.form.notes"),
            type: "textarea",
            required: true, gridCols: 2,
        },


    ];



    const handleTab3Submit = async () => {
        const valid = await form3Ref.current?.validate();
        if (!valid) return;


        router.push("/dashboard/opVisitCreation");
    };

    return (
        <>
            <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
                <div className="flex gap-3 justify-between items-center">
                    <Link
                        href="/dashboard/opVisitCreation"
                        className="my-5 group flex items-center gap-2
                             duration-300
                            hover:text-(--primary-red)"
                    >
                        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
                        {t("common.back")}
                    </Link>


                </div>
                <h1 className="text-2xl font-bold mb-6">{t("opVisit.create.formTitle")}</h1>

                <div className="border-0 shadow-lg pt-0 ">
                    <Card className="border-2 border-primary shadow-lg pt-0">
                        <CardHeader className=" rounded-t-lg overflow-hidden p-6 px-6 border-b border-gray-300">
                            <CardTitle className="text-2xl">
                                {isEditMode ? t("opVisit.create.updateTitle") : t("opVisit.create.createTitle")}
                            </CardTitle>

                            <CardDescription>
                                {t("opVisit.create.description")}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="px-0">
                            <FormMaster
                                key={isEditMode ? id : form3Key}
                                ref={form3Ref}
                                fields={opVisitForm}
                                initialValues={
                                    {}
                                }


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

                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => router.push("/dashboard/opVisitCreation")}
                                    >
                                        {t("common.cancel")}
                                    </Button>
                                    <Button type="submit" variant="danger">
                                        {isEditMode ? t("opVisit.create.updateButton") : t("opVisit.create.saveButton")}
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

export default OPVisitCreatePage;