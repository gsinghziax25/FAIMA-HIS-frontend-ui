"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { FiTrash2 } from "react-icons/fi";
import {
  useGetLabTestMasterQuery,
  useGetLabTestPanelMembersByPanelQuery,
  useAddLabTestPanelMemberMutation,
  useDeleteLabTestPanelMemberMutation,
} from "@/features/api/labMasterApi";
import { buildCreatePayload } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10";

const PanelMembersSection = ({ panelTestId }) => {
  const t = useT("lab");
  const [selectedTestId, setSelectedTestId] = useState("");

  const { data: allTests } = useGetLabTestMasterQuery({ pageSize: 500 });
  const { data: membersData, isLoading } =
    useGetLabTestPanelMembersByPanelQuery(panelTestId, { skip: !panelTestId });
  const [addMember, { isLoading: isAdding }] = useAddLabTestPanelMemberMutation();
  const [removeMember] = useDeleteLabTestPanelMemberMutation();

  const members = membersData?.data ?? [];
  const memberTestIds = useMemo(
    () => new Set(members.map((m) => m.childTestId)),
    [members]
  );

  const availableTests = useMemo(
    () =>
      (allTests?.data ?? []).filter(
        (test) => test.id !== panelTestId && !memberTestIds.has(test.id)
      ),
    [allTests, panelTestId, memberTestIds]
  );

  const handleAdd = async () => {
    if (!selectedTestId) return;
    try {
      await addMember(
        buildCreatePayload({
          panelTestId,
          childTestId: selectedTestId,
        })
      ).unwrap();
      handleApiSuccess(t("testMaster.panelMembers.added"));
      setSelectedTestId("");
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleRemove = async (memberId) => {
    try {
      await removeMember(memberId).unwrap();
      handleApiSuccess(t("testMaster.panelMembers.removed"));
    } catch (err) {
      handleApiError(err);
    }
  };

  return (
    <div className="border-2 border-primary shadow-lg rounded-lg bg-white p-6">
      <h3 className="text-lg font-semibold text-gray-800">
        {t("testMaster.panelMembers.title")}
      </h3>
      <p className="text-sm text-gray-500 mb-4">
        {t("testMaster.panelMembers.description")}
      </p>

      <div className="flex gap-2 mb-4">
        <select
          className={inputClass}
          value={selectedTestId}
          onChange={(e) => setSelectedTestId(e.target.value)}
        >
          <option value="">{t("testMaster.panelMembers.selectPlaceholder")}</option>
          {availableTests.map((test) => (
            <option key={test.id} value={test.id}>
              {test.name} ({test.code})
            </option>
          ))}
        </select>
        <Button
          variant="primary"
          disabled={!selectedTestId || isAdding}
          loading={isAdding}
          onClick={handleAdd}
        >
          {t("common.add")}
        </Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-gray-400">
          {t("testMaster.panelMembers.loading")}
        </p>
      ) : members.length === 0 ? (
        <p className="text-sm text-gray-400">
          {t("testMaster.panelMembers.empty")}
        </p>
      ) : (
        <div className="divide-y border border-gray-200 rounded-lg">
          {members.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between p-3"
            >
              <p className="text-sm text-gray-800">{m.childTestName}</p>
              <button
                onClick={() => handleRemove(m.id)}
                className="text-gray-400 hover:text-red-500 cursor-pointer"
                title={t("common.remove")}
                aria-label={t("common.remove")}
              >
                <FiTrash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PanelMembersSection;
