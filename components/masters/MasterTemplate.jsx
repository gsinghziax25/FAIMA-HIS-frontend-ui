// FILE: src/components/masters/MasterTemplate.jsx
import React, { useEffect, useMemo, useState, useCallback } from "react";
import Modal from "@/components/reuseableComponents/Modal";
import DataTable from "@/components/reuseableComponents/DataTable";
import Pagination from "@/components/reuseableComponents/Pagination";
import { Button } from "@/components/ui/button";
import FormMaster from "@/components/formbuilder/FormMaster";
import CustomSelect from "../formbuilder/CustomSelect";
import Swal from "sweetalert2";
import { RiDeleteBin6Line } from "react-icons/ri";
import { FaRegEdit } from "react-icons/fa";

export default function MasterTemplate({
  title,
  fields,
  initialData = [],
  columns = [],
  idKey = "id",
  onDataUpdate,
}) {
  const [data, setData] = useState(initialData);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  // Pagination & search
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = useMemo(() => {
    const q = (searchTerm || "").toLowerCase().trim();
    return data.filter((r) =>
      q
        ? Object.values(r).some((v) =>
            (v || "").toString().toLowerCase().includes(q),
          )
        : true,
    );
  }, [data, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, currentPage, rowsPerPage]);

  // CRUD Handlers
  const handleCreate = useCallback(
    (formData, { resetForm }) => {
      const newRow = { [idKey]: Date.now(), ...formData };
      const updated = [...data, newRow];
      setData(updated);
      onDataUpdate(updated);
      resetForm();
      setShowModal(false);
      setEditing(null);
    },
    [data, idKey, onDataUpdate],
  );

  const handleEdit = useCallback(
    (formData, { resetForm }) => {
      const updated = data.map((row) =>
        row[idKey] === editing[idKey] ? { ...row, ...formData } : row,
      );
      setData(updated);
      onDataUpdate(updated);
      resetForm();
      setShowModal(false);
      setEditing(null);
    },
    [data, editing, idKey, onDataUpdate],
  );

  const handleDelete = (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This record will be deleted permanently!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        const updated = data.filter((r) => r[idKey] !== id);
        setData(updated);
        onDataUpdate(updated);
        Swal.fire({
          title: "Deleted!",
          text: "Record has been removed.",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
        });
      }
    });
  };

  const startEdit = (row) => {
    setEditing(row);
    setShowModal(true);
  };

  const openAddModal = () => {
    setEditing(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditing(null);
  };

  const cols = useMemo(() => {
    const hasAction = columns.some((c) => c.accessor === "action");
    if (hasAction) return columns;

    return [
      ...columns,
      {
        header: "Action",
        accessor: "action",
        render: (row) => (
          <div className="flex items-center gap-2">
            <Button
              variant="link"
              onClick={() => startEdit(row)}
              className="text-primary hover:text-( --primary-hover)"
            >
              <FaRegEdit />
            </Button>{" "}
            |
            <Button
              variant="link"
              onClick={() => handleDelete(row[idKey])}
              className="text-red-400 hover:text-red-600"
            >
              <RiDeleteBin6Line />
            </Button>
          </div>
        ),
      },
    ];
  }, [columns]);
  // In MasterTemplate
  const memoizedFields = useMemo(() => fields, [fields]);
  return (
    <div className="p-4 bg-white rounded-xl shadow-sm grid grid-cols-1">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-4 mb-4">
        <div className="flex items-center flex-wrap gap-3">
          <Button onClick={openAddModal}>+ Add</Button>
        </div>

        <h3 className="text-lg font-semibold">{title}</h3>
        <div className=""></div>
        <div className=""></div>
      </div>

      {/* Table */}
      {/* {paginated.length > 0 ? ( */}
      <DataTable columns={cols} data={paginated} height="auto" />
      {/* // ) : (
            //     <>
            //         <DataTable columns={cols} data={paginated} height="auto" />
            //         <div className="text-center py-10 text-gray-500 font-medium">
            //             <p>No Data Found</p>
            //         </div>
            //     </>
            // )} */}

      {/* Pagination */}
      <div className="mt-4 flex items-center gap-5 justify-center lg:justify-between flex-col lg:flex-row">
        <div className="text-sm text-gray-600">
          Showing {paginated.length} of {filtered.length} items
        </div>
        <div className=" flex items-center gap-4 flex-col lg:flex-row justify-center">
          <div className="w-28 flex items-center gap-2">
            <span className="text-sm text-gray-700">Rows:</span>
            <CustomSelect
              name="rowsPerPage"
              options={[1, 5, 10, 12, 20, 50].map((n) => ({
                label: n,
                value: n,
              }))}
              value={rowsPerPage}
              onChange={(val) => {
                setRowsPerPage(Number(val));
                setCurrentPage(1);
              }}
            />
          </div>
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPrev={() => setCurrentPage((p) => Math.max(1, p - 1))}
            onNext={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            onPage={setCurrentPage}
          />
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <Modal
          title={editing ? `Edit ${title}` : `Add ${title}`}
          onClose={closeModal}
        >
          <div className="p-1">
            {/* CRITICAL: Wait for editing to be fully set */}
            {editing !== undefined && (
              <FormMaster
                key={editing ? editing[idKey] : "new"}
                fields={memoizedFields}
                initialValues={editing || {}}
                onSubmit={editing ? handleEdit : handleCreate}
                actions={
                  <div className="flex gap-3 justify-end mt-4">
                    <Button variant="outline" onClick={closeModal}>
                      Cancel
                    </Button>
                    <Button type="submit">Save</Button>
                  </div>
                }
              />
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
