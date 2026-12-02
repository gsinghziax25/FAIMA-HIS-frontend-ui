"use client";

import React, { useState } from "react";
import {
    useCreateLeadNoteMutation,
    useDeleteLeadNoteMutation,
    useLeadNotesByLeadQuery,
    usePinLeadNoteMutation,
    useUpdateLeadNoteMutation,
} from "@/features/api/leadApi";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import { BsPin, BsPinFill } from "react-icons/bs";
import { LuPencil } from "react-icons/lu";
import { RiDeleteBinLine } from "react-icons/ri";

const LeadNotes = ({ leadId }) => {
    const t = useT("crm");
    const { user } = useAuth();

    const tenantId = user?.userData?.user?.tenantId;
    const entityId = user?.userData?.user?.selectedEntityId;
    const userId = user?.userData?.user?.id;
    const userName = user?.userData?.user?.fullName || "Admin";

    const { data: leadNotes, isLoading: isLeadNotesLoading } =
        useLeadNotesByLeadQuery({ leadId });
    const leadNotesData = leadNotes?.data || [];

    const [createLeadNote, { isLoading: isCreating }] = useCreateLeadNoteMutation();
    const [updateLeadNote, { isLoading: isUpdating }] = useUpdateLeadNoteMutation();
    const [deleteLeadNote, { isLoading: isDeleting }] = useDeleteLeadNoteMutation();
    const [pinLeadNote, { isLoading: isPinning }] = usePinLeadNoteMutation();

    const [newNoteText, setNewNoteText] = useState("");
    const [editingNoteId, setEditingNoteId] = useState(null);
    const [editingText, setEditingText] = useState("");

    // ─── Create ───────────────────────────────────────────────────────────────
    const handleCreate = async () => {
        if (!newNoteText.trim()) return;
        const now = new Date().toISOString();
        await createLeadNote({
            tenantId,
            entityId,
            leadId,
            noteText: newNoteText.trim(),
            isPinned: false,
            isActive: true,
            isDelete: false,
            createdOn: now,
            createdBy: userId,
        });
        setNewNoteText("");
    };

    // ─── Edit ─────────────────────────────────────────────────────────────────
    const handleEditClick = (note) => {
        setEditingNoteId(note.id);
        setEditingText(note.noteText);
    };

    const handleUpdate = async (note) => {
        if (!editingText.trim()) return;
        const now = new Date().toISOString();
        await updateLeadNote({
            id: note.id,
            tenantId: note.tenantId,
            entityId: note.entityId,
            leadId: note.leadId,
            noteText: editingText.trim(),
            isPinned: note.isPinned,
            isActive: note.isActive,
            isDelete: note.isDelete,
            modifyOn: now,
            modifyBy: userId,
            createdByName: userName,
        });
        setEditingNoteId(null);
        setEditingText("");
    };

    // ─── Delete ───────────────────────────────────────────────────────────────
    const handleDelete = async (id) => {
        await deleteLeadNote({ id });
    };

    // ─── Pin / Unpin ──────────────────────────────────────────────────────────
    const handlePin = async (id) => {
        await pinLeadNote({ id, modifiedBy: userId });
    };

    return (
        <div style={{ padding: "16px 0" }}>
            {/* Header */}
            <h2 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "12px" }}>
                {t("leadsD.notes.title")}
            </h2>

            <hr style={{ borderColor: "#e5e7eb", marginBottom: "0" }} />

            {/* Notes List */}
            {isLeadNotesLoading ? (
                <p style={{ padding: "16px 0", color: "#6b7280", fontSize: "14px" }}>
                    {t("leadsD.notes.loading")}
                </p>
            ) : leadNotesData.length === 0 ? (
                <p style={{ padding: "12px 0", color: "#9ca3af", fontSize: "14px" }}>
                    {t("leadsD.notes.empty")}
                </p>
            ) : (
                leadNotesData.map((note) => (
                    <div key={note.id}>
                        <div
                            style={{
                                display: "flex",
                                alignItems: "flex-start",
                                justifyContent: "space-between",
                                padding: "14px 0",
                                gap: "12px",
                            }}
                        >
                            {/* Note content / edit field */}
                            <div style={{ flex: 1 }}>
                                {editingNoteId === note.id ? (
                                    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                        <textarea
                                            value={editingText}
                                            onChange={(e) => setEditingText(e.target.value)}
                                            rows={2}
                                            style={{
                                                flex: 1,
                                                border: "1px solid #d1d5db",
                                                borderRadius: "8px",
                                                padding: "8px 12px",
                                                fontSize: "14px",
                                                resize: "vertical",
                                                outline: "none",
                                                color: "#111827",
                                                backgroundColor: "#f9fafb",
                                            }}
                                        />
                                        <button
                                            onClick={() => handleUpdate(note)}
                                            disabled={isUpdating}
                                            style={{
                                                backgroundColor: "#ef4444",
                                                color: "#fff",
                                                border: "none",
                                                borderRadius: "8px",
                                                padding: "8px 18px",
                                                fontWeight: "600",
                                                fontSize: "14px",
                                                cursor: "pointer",
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            {t("common.save")}
                                        </button>
                                        <button
                                            onClick={() => setEditingNoteId(null)}
                                            style={{
                                                backgroundColor: "transparent",
                                                color: "#6b7280",
                                                border: "1px solid #d1d5db",
                                                borderRadius: "8px",
                                                padding: "8px 14px",
                                                fontSize: "14px",
                                                cursor: "pointer",
                                            }}
                                        >
                                            {t("common.cancel")}
                                        </button>
                                    </div>
                                ) : (
                                    <p style={{ fontSize: "14px", color: "#374151", margin: 0, lineHeight: "1.6" }}>
                                        {note.noteText}
                                    </p>
                                )}
                            </div>

                            {/* Action Buttons */}
                            {editingNoteId !== note.id && (
                                <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                                    {/* Pin button */}
                                    <button
                                        onClick={() => handlePin(note.id)}
                                        disabled={isPinning}
                                        title={note.isPinned ? t("leadsD.notes.unpin") : t("leadsD.notes.pin")}
                                        style={{
                                            width: "38px",
                                            height: "38px",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            borderRadius: "8px",
                                            border: "none",
                                            cursor: "pointer",
                                            backgroundColor: note.isPinned ? "#ef4444" : "#f3f4f6",
                                            color: note.isPinned ? "#fff" : "#6b7280",
                                            transition: "all 0.2s",
                                        }}
                                    >
                                        {note.isPinned ? (
                                            <BsPinFill size={16} />
                                        ) : (
                                            <BsPin size={16} />
                                        )}
                                    </button>

                                    {/* Edit button */}
                                    <button
                                        onClick={() => handleEditClick(note)}
                                        title={t("common.edit")}
                                        style={{
                                            width: "38px",
                                            height: "38px",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            borderRadius: "8px",
                                            border: "1px solid #e5e7eb",
                                            cursor: "pointer",
                                            backgroundColor: "#fff",
                                            color: "#6b7280",
                                            transition: "all 0.2s",
                                        }}
                                    >
                                        <LuPencil size={15} />
                                    </button>

                                    {/* Delete button */}
                                    <button
                                        onClick={() => handleDelete(note.id)}
                                        disabled={isDeleting}
                                        title={t("common.delete")}
                                        style={{
                                            width: "38px",
                                            height: "38px",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            borderRadius: "8px",
                                            border: "1px solid #e5e7eb",
                                            cursor: "pointer",
                                            backgroundColor: "#fff",
                                            color: "#6b7280",
                                            transition: "all 0.2s",
                                        }}
                                    >
                                        <RiDeleteBinLine size={16} />
                                    </button>
                                </div>
                            )}
                        </div>
                        <hr style={{ borderColor: "#e5e7eb" }} />
                    </div>
                ))
            )}

            {/* Add Note Section */}
            <div style={{ marginTop: "16px" }}>
                <p style={{ fontSize: "14px", fontWeight: "600", marginBottom: "8px", color: "#111827" }}>
                    {t("leadsD.notes.addNote")}
                </p>
                <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                    <textarea
                        value={newNoteText}
                        onChange={(e) => setNewNoteText(e.target.value)}
                        placeholder={t("leadsD.notes.placeholder")}
                        rows={2}
                        style={{
                            flex: 1,
                            border: "1px solid #e5e7eb",
                            borderRadius: "8px",
                            padding: "10px 14px",
                            fontSize: "14px",
                            resize: "vertical",
                            outline: "none",
                            color: "#374151",
                            backgroundColor: "#f9fafb",
                        }}
                    />
                    <button
                        onClick={handleCreate}
                        disabled={isCreating || !newNoteText.trim()}
                        style={{
                            backgroundColor: "#ef4444",
                            color: "#fff",
                            border: "none",
                            borderRadius: "8px",
                            padding: "10px 24px",
                            fontWeight: "600",
                            fontSize: "14px",
                            cursor: newNoteText.trim() ? "pointer" : "not-allowed",
                            opacity: !newNoteText.trim() ? 0.7 : 1,
                            whiteSpace: "nowrap",
                            alignSelf: "stretch",
                        }}
                    >
                        {isCreating ? t("common.saving") : t("common.save")}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LeadNotes;