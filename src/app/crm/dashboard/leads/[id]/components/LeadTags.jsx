// "use client";

// import React, { useState, useMemo } from "react";
// import {
//     useAssignTagToLeadMutation,
//     useRemoveTagFromLeadMutation,
//     useTagsByLeadIdQuery,
//     useTagsByTypeQuery,
// } from "@/features/api/tagApi";

// import { useAuth } from "@/hooks/useAuth";
// import { LuPencil, LuPlus } from "react-icons/lu";
// import { X } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import CustomSelect from "@/components/formbuilder/CustomSelect";


// const LeadTags = ({ leadId }) => {
//     const { user } = useAuth();

//     const tenantId = user?.userData?.user?.tenantId;
//     const entityId = user?.userData?.user?.selectedEntityId;
//     const userId = user?.userData?.user?.id;

//     const { data: tagsRes, isLoading: loadingAssigned } =
//         useTagsByLeadIdQuery({ leadId });

//     const { data: tagsByTypeRes, isLoading: loadingAll } =
//         useTagsByTypeQuery({
//             tagType: "Lead",
//             tenantId,
//             entityId,
//         });

//     const [assignTag, { isLoading: assigning }] =
//         useAssignTagToLeadMutation();

//     const [removeTag, { isLoading: removing }] =
//         useRemoveTagFromLeadMutation();


//     const assignedTags = tagsRes?.data || [];
//     const allTags = tagsByTypeRes?.data || [];

//     console.log("all tags", allTags);

//     const assignedIds = useMemo(
//         () => new Set(assignedTags.map((t) => t.id)),
//         [assignedTags]
//     );

//     const availableTags = allTags.filter((t) => !assignedIds.has(t.id));

//     const tagOptions = availableTags.map(tag => ({
//         label: tag.tagName,
//         value: tag.id
//     }));


//     const [selectedTagId, setSelectedTagId] = useState("");


//     const handleAssign = async () => {
//         if (!selectedTagId) return;

//         await assignTag({
//             leadId,
//             tagId: selectedTagId,
//             createdBy: userId,
//         });

//         setSelectedTagId("");
//     };

//     const handleRemove = async (tagId) => {
//         await removeTag({
//             leadId,
//             tagId,
//         });
//     };

//     const isLoading = loadingAssigned || loadingAll;

//     return (
//         <div className="py-4">

//             {/* header */}
//             <h2 className="text-lg font-bold text-gray-800 mb-3">
//                 Tags
//             </h2>

//             <hr className="border-gray-200" />

//             {/* assigned tags */}
//             {isLoading ? (
//                 <p className="py-4 text-sm text-gray-400">
//                     Loading...
//                 </p>
//             ) : assignedTags.length === 0 ? (
//                 <p className="py-3 text-sm text-gray-400">
//                     No tags assigned yet.
//                 </p>
//             ) : (
//                 assignedTags.map((tag) => (
//                     <div key={tag.id}>
//                         <div className="flex items-start justify-between gap-3 py-3.5">
//                             {/* label */}
//                             <div className="flex-1">
//                                 <div
//                                     className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium"
//                                     style={{
//                                         backgroundColor: tag.tagColor + "20",
//                                         color: tag.tagColor,
//                                         border: `1px solid ${tag.tagColor}40`,
//                                     }}
//                                 >
//                                     {tag.tagName}
//                                 </div>
//                             </div>

//                             {/* delete */}
//                             <Button variant={"danger"}
//                                 title="Remove tag"
//                                 onClick={() => handleRemove(tag.id)}
//                                 disabled={removing}
//                             >
//                                 <X size={14} />
//                             </Button>
//                         </div>
//                     </div>
//                 ))
//             )}

//             {/* assign tag */}
//             <div className="mt-5 w-full">
//                 <p className="text-sm font-semibold text-gray-800 mb-3">
//                     Assign Tag
//                 </p>

//                 <div className="flex gap-2 items-center flex-1 w-60">
//                     <div className="min-w-90">
//                         <CustomSelect
//                             name="leadTag"
//                             value={selectedTagId || null}
//                             onChange={(val) => setSelectedTagId(val)}
//                             options={tagOptions}
//                             placeholder="Select Tag"
//                         />
//                     </div>

//                     <Button variant={"danger"}
//                         onClick={handleAssign}
//                         disabled={!selectedTagId || assigning}
//                     >
//                         {assigning ? "Saving..." : "Assign"}
//                     </Button>
//                 </div>
//             </div>

//         </div>
//     );
// };

// export default LeadTags;


"use client";

import React, { useState, useMemo } from "react";
import {
    useAssignTagToLeadMutation,
    useRemoveTagFromLeadMutation,
    useTagsByLeadIdQuery,
    useTagsByTypeQuery,
} from "@/features/api/tagApi";

import { useAuth } from "@/hooks/useAuth";
import { X, Tag, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import { useT } from "@/lib/i18n/useT";


const LeadTags = ({ leadId }) => {
    const t = useT("crm");
    const { user } = useAuth();

    const tenantId = user?.userData?.user?.tenantId;
    const entityId = user?.userData?.user?.selectedEntityId;
    const userId = user?.userData?.user?.id;

    const { data: tagsRes, isLoading: loadingAssigned } =
        useTagsByLeadIdQuery({ leadId });

    const { data: tagsByTypeRes, isLoading: loadingAll } =
        useTagsByTypeQuery({
            tagType: "Lead",
            tenantId,
            entityId,
        });

    const [assignTag, { isLoading: assigning }] =
        useAssignTagToLeadMutation();

    const [removeTag, { isLoading: removing }] =
        useRemoveTagFromLeadMutation();

    const assignedTags = tagsRes?.data || [];
    const allTags = tagsByTypeRes?.data || [];

    console.log("all tags", allTags);

    const assignedIds = useMemo(
        () => new Set(assignedTags.map((tg) => tg.id)),
        [assignedTags]
    );

    const availableTags = allTags.filter((tg) => !assignedIds.has(tg.id));

    const tagOptions = availableTags.map(tag => ({
        label: tag.tagName,
        value: tag.id
    }));

    const [selectedTagId, setSelectedTagId] = useState("");

    const handleAssign = async () => {
        if (!selectedTagId) return;

        await assignTag({
            leadId,
            tagId: selectedTagId,
            createdBy: userId,
        });

        setSelectedTagId("");
    };

    const handleRemove = async (tagId) => {
        await removeTag({
            leadId,
            tagId,
        });
    };

    const isLoading = loadingAssigned || loadingAll;

    return (
        <div className="bg-white ">

            {/* Header */}
            <div className="flex items-center gap-2.5 mb-5">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500 shrink-0">
                    <Tag size={15} />
                </div>
                <h2 className="text-sm font-semibold text-gray-900 tracking-tight">
                    {t("leadsC.tags.title")}
                </h2>
                {!isLoading && (
                    <span className="ms-auto text-[11px] font-medium text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">
                        {t("leadsC.tags.assignedCount", { count: assignedTags.length })}
                    </span>
                )}
            </div>

            <hr className="border-gray-100 mb-5" />

            {/* Assigned Tags */}
            {isLoading ? (
                <div className="flex flex-wrap gap-2">
                    {[80, 110, 70].map((w, i) => (
                        <div
                            key={i}
                            className="h-7 rounded-full bg-gray-100 animate-pulse"
                            style={{ width: w }}
                        />
                    ))}
                </div>
            ) : assignedTags.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-6 text-center">
                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-300">
                        <Tag size={18} />
                    </div>
                    <p className="text-xs text-gray-400">{t("leadsC.tags.empty")}</p>
                </div>
            ) : (
                <div className="flex flex-wrap gap-2">
                    {assignedTags.map((tag) => (
                        <div
                            key={tag.id}
                            className="inline-flex items-center gap-1.5 ps-3 pe-2 py-1 rounded-full text-xs font-medium border transition-all"
                            style={{
                                backgroundColor: tag.tagColor + "18",
                                color: tag.tagColor,
                                borderColor: tag.tagColor + "30",
                            }}
                        >
                            <span>{tag.tagName}</span>
                            <button
                                title={t("leadsC.tags.removeTag")}
                                onClick={() => handleRemove(tag.id)}
                                disabled={removing}
                                className="w-4 h-4 rounded-full flex items-center justify-center opacity-50 hover:opacity-100 hover:bg-black/10 transition-all disabled:cursor-not-allowed disabled:opacity-30"
                                style={{ color: tag.tagColor }}
                            >
                                <X size={11} strokeWidth={2.5} />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Assign Tag */}
            <div className="mt-5 pt-5 border-t border-gray-100">
                <span className="block text-[11px] font-semibold text-gray-500 uppercase tracking-widest mb-2.5">
                    {t("leadsC.tags.assignTitle")}
                </span>
                <div className="flex items-center gap-2">
                    <div className="flex-1 min-w-0">
                        <CustomSelect
                            name="leadTag"
                            value={selectedTagId || null}
                            onChange={(val) => setSelectedTagId(val)}
                            options={tagOptions}
                            placeholder={t("leadsC.tags.selectPlaceholder")}
                        />
                    </div>
                    <Button variant={"primary"}
                        onClick={handleAssign}
                        disabled={!selectedTagId || assigning}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-gray-900 rounded-lg shrink-0 transition-all hover:bg-gray-800 hover:-translate-y-px active:translate-y-0 disabled:opacity-40 disabled:cursor-not-allowed disabled:translate-y-0"
                    >
                        {assigning ? (
                            <>
                                <Loader2 size={12} className="animate-spin" />
                                {t("common.saving")}
                            </>
                        ) : (
                            <>
                                <Plus size={13} strokeWidth={2.5} />
                                {t("leadsC.tags.assign")}
                            </>
                        )}
                    </Button>
                </div>
            </div>

        </div>
    );
};

export default LeadTags;