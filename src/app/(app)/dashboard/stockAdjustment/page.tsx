"use client";

import React, { useState, useRef, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  FiCornerUpLeft,
  FiDownload,
  FiPlus,
  FiRefreshCw,
  FiRepeat,
  FiSliders,
} from "react-icons/fi";
import { FiEdit } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import Pagination from "@/components/reuseableComponents/Pagination";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { GoDownload } from "react-icons/go";
import {
  AlertTriangle,
  ArrowRightLeft,
  Boxes,
  CalendarX2,
  CheckCircle2,
  CircleCheckBig,
  CircleDollarSign,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  Ellipsis,
  FileClock,
  Package,
  PackageCheck,
  PackageX,
  ShieldAlert,
  ShieldPlus,
  SlidersHorizontal,
  TriangleAlert,
  Vault,
  Wrench,
  XCircle,
} from "lucide-react";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BsBoxArrowInRight, BsCalendarCheck, BsUpcScan } from "react-icons/bs";
import { MdRemoveRedEye } from "react-icons/md";
import { GiExitDoor } from "react-icons/gi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, timeLocale, useLocaleFormat } from "@/lib/i18n/format";
import { useDirection } from "@/context/DirectionContext";

// --- 15 Mock Records ---
const MOCK_INVENTORY = [
  {
    id: 1,
    itemName: "Paracetamol 650mg",
    category: "Analgesic",
    inventoryDate: "2024-03-01T10:00:00",
    price: 50,
    quantity: 100,
    status: "In Stock",
  },
  {
    id: 2,
    itemName: "Amoxicillin 500mg",
    category: "Antibiotic",
    inventoryDate: "2024-03-05T14:30:00",
    price: 120,
    quantity: 8,
    status: "Low Stock",
  },
  {
    id: 3,
    itemName: "Ibuprofen 400mg",
    category: "Analgesic",
    inventoryDate: "2024-03-10T09:15:00",
    price: 80,
    quantity: 0,
    status: "Out of Stock",
  },
  {
    id: 4,
    itemName: "Vitamin C 500mg",
    category: "Supplement",
    inventoryDate: "2024-03-12T11:00:00",
    price: 200,
    quantity: 50,
    status: "In Stock",
  },
  {
    id: 5,
    itemName: "Metformin 500mg",
    category: "Antidiabetic",
    inventoryDate: "2024-03-14T08:45:00",
    price: 150,
    quantity: 200,
    status: "In Stock",
  },
  {
    id: 6,
    itemName: "Atorvastatin 10mg",
    category: "Cardiovascular",
    inventoryDate: "2024-03-16T16:20:00",
    price: 340,
    quantity: 12,
    status: "Low Stock",
  },
  {
    id: 7,
    itemName: "Cetirizine 10mg",
    category: "Antihistamine",
    inventoryDate: "2024-03-18T10:30:00",
    price: 45,
    quantity: 300,
    status: "In Stock",
  },
  {
    id: 8,
    itemName: "Azithromycin 500mg",
    category: "Antibiotic",
    inventoryDate: "2024-03-20T12:00:00",
    price: 180,
    quantity: 0,
    status: "Out of Stock",
  },
  {
    id: 9,
    itemName: "Omeprazole 20mg",
    category: "Gastrointestinal",
    inventoryDate: "2024-03-21T09:00:00",
    price: 95,
    quantity: 85,
    status: "In Stock",
  },
  {
    id: 10,
    itemName: "Amlodipine 5mg",
    category: "Cardiovascular",
    inventoryDate: "2024-03-22T15:10:00",
    price: 60,
    quantity: 150,
    status: "In Stock",
  },
  {
    id: 11,
    itemName: "Pantoprazole 40mg",
    category: "Gastrointestinal",
    inventoryDate: "2024-03-24T11:25:00",
    price: 110,
    quantity: 4,
    status: "Low Stock",
  },
  {
    id: 12,
    itemName: "Montelukast 10mg",
    category: "Respiratory",
    inventoryDate: "2024-03-25T14:40:00",
    price: 210,
    quantity: 75,
    status: "In Stock",
  },
  {
    id: 13,
    itemName: "Dextromethorphan",
    category: "Cough Syrup",
    inventoryDate: "2024-03-26T10:00:00",
    price: 85,
    quantity: 0,
    status: "Out of Stock",
  },
  {
    id: 14,
    itemName: "Zincovit Tabs",
    category: "Supplement",
    inventoryDate: "2024-03-27T13:15:00",
    price: 165,
    quantity: 120,
    status: "In Stock",
  },
  {
    id: 15,
    itemName: "Loratadine 10mg",
    category: "Antihistamine",
    inventoryDate: "2024-03-28T17:05:00",
    price: 40,
    quantity: 90,
    status: "In Stock",
  },
];
const StockAdjustment = () => {
  const router = useRouter();
  const t = useT("stock");
  const { lang } = useLocaleFormat();
  const { direction } = useDirection();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(12);
  // For filter panel visibility and filter form state
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const filterRef = useRef(null);
  const filterButtonRef = useRef(null);
  // Filter form state (these are the values shown in the filter panel controls)
  const [filterDate, setFilterDate] = useState(""); // yyyy-mm-dd
  const [filterItemName, setFilterItemName] = useState("");
  const [filterStatus, setFilterStatus] = useState(null);
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        filterRef.current &&
        !filterRef.current.contains(event.target) &&
        filterButtonRef.current &&
        !filterButtonRef.current.contains(event.target)
      ) {
        setShowFilterPanel(false);
      }
    }
    if (showFilterPanel) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showFilterPanel]);
  // Applied filters (updated when user clicks Search)
  const [appliedFilters, setAppliedFilters] = useState({
    date: "",
    itemName: "",
    status: "",
  });
  // applied top search term (snapshot when Search is clicked)

  const stats = useMemo(() => {
    const inStock = MOCK_INVENTORY.filter(
      (i) => i.status === "In Stock"
    ).length;
    const lowStock = MOCK_INVENTORY.filter(
      (i) => i.status === "Low Stock"
    ).length;
    const outStock = MOCK_INVENTORY.filter(
      (i) => i.status === "Out of Stock"
    ).length;
    const totalSale = MOCK_INVENTORY.reduce(
      (acc, curr) => acc + curr.price * curr.quantity,
      0
    );

    return { inStock, outStock, lowStock, totalSale };
  }, []);
  // Build a filtered list of raw inventory objects using applied filters + appliedSearchTerm
  const filteredData = useMemo(() => {
    return MOCK_INVENTORY.filter((item) => {
      // Top search bar logic
      const matchesGlobalSearch =
        item.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase());
      // Panel filters logic
      const matchesDate = appliedFilters.date
        ? item.inventoryDate.startsWith(appliedFilters.date)
        : true;
      const matchesName = appliedFilters.itemName
        ? item.itemName
            .toLowerCase()
            .includes(appliedFilters.itemName.toLowerCase())
        : true;
      const matchesStatus = appliedFilters.status
        ? item.status === appliedFilters.status
        : true;
      return matchesGlobalSearch && matchesDate && matchesName && matchesStatus;
    });
  }, [searchTerm, appliedFilters]);
  // Pagination computations
  const totalPages = Math.max(
    1,
    Math.ceil((filteredData?.length ?? 0) / rowsPerPage)
  );

  // Columns: keep your original column definitions but add a render for invoiceDate for readability

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filteredData.slice(start, start + rowsPerPage);
  }, [filteredData, currentPage, rowsPerPage]); // --- Calculations for Stats Cards ---
  const columns = [
    {
      header: t("stockAdjustment.list.columns.adjustmentNo"),
      accessor: "itemName",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("stockAdjustment.list.columns.date"),
      accessor: "inventoryDate",
      sortable: true,
      columnSearchable: true,
      // Provide a render to format date if DataTable supports render property
      render: (row) => {
        const val = row.inventoryDate ?? row.raw?.inventoryDate;
        if (!val) return "-";
        try {
          const d = new Date(val);
          if (Number.isNaN(d.getTime())) return val;
          return (
            <bdi>
              {d.toLocaleDateString(dateLocale(lang), {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}{" "}
              {d.toLocaleTimeString(timeLocale(lang), {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </bdi>
          );
        } catch (e) {
          return val;
        }
      },
    },
    {
      header: t("stockAdjustment.list.columns.store"),
      accessor: "itemName",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("stockAdjustment.list.columns.reason"),
      accessor: "category",
      sortable: true,
      columnSearchable: true,
    },

    {
      header: t("stockAdjustment.list.columns.items"),
      accessor: "price",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("stockAdjustment.list.columns.qty"),
      accessor: "quantity",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("stockAdjustment.list.columns.status"),
      accessor: "status",
      sortable: true,
      render: (row) => (
        <span
          className={`px-2 py-1 rounded-full text-[10px] font-bold ${
            row.status === "In Stock"
              ? "bg-green-100 text-green-700"
              : row.status === "Low Stock"
              ? "bg-orange-100 text-orange-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {t(`stockAdjustment.status.${keySlug(row.status)}`, {
            defaultValue: row.status,
          }).toUpperCase()}
        </span>
      ),
    },
    {
      header: t("stockAdjustment.list.columns.action"),
      accessor: "action",
      render: (row) => {
        return (
          <DropdownMenu dir={direction}>
            <DropdownMenuTrigger asChild>
              <Ellipsis className="cursor-pointer rotate-90" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem
                onClick={() => router.push(`/dashboard/stockAdjustment/view`)}
                className="cursor-pointer gap-2 text-sm"
              >
                <MdRemoveRedEye className="w-4 h-4" />
                {t("stockAdjustment.list.actions.viewDetails")}
              </DropdownMenuItem>

              <DropdownMenuItem
                // onClick={() => openEditModal(row)}
                onClick={() =>
                  router.push(
                    `/dashboard/appointmentCreation/addNew/docDetails?appointmentId=${row.id}`
                  )
                }
                className="cursor-pointer gap-2 text-sm"
              >
                <FiRefreshCw className="w-4 h-4" />
                {t("stockAdjustment.list.actions.approve")}
              </DropdownMenuItem>
              <DropdownMenuItem
                // onClick={() => openEditModal(row)}
                onClick={() =>
                  router.push(
                    `/dashboard/appointmentCreation/addNew/docDetails?appointmentId=${row.id}`
                  )
                }
                className="cursor-pointer gap-2 text-sm"
              >
                <FiRepeat className="w-4 h-4" />
                {t("stockAdjustment.list.actions.reject")}
              </DropdownMenuItem>
              <DropdownMenuItem
                // onClick={() => openEditModal(row)}
                onClick={() =>
                  router.push(
                    `/dashboard/appointmentCreation/addNew/docDetails?appointmentId=${row.id}`
                  )
                }
                className="cursor-pointer gap-2 text-sm"
              >
                <FiSliders className="w-4 h-4" />
                {t("stockAdjustment.list.actions.adjust")}
              </DropdownMenuItem>
              <DropdownMenuItem
                // onClick={() => openEditModal(row)}
                onClick={() =>
                  router.push(
                    `/dashboard/appointmentCreation/addNew/docDetails?appointmentId=${row.id}`
                  )
                }
                className="cursor-pointer gap-2 text-sm"
              >
                <FiCornerUpLeft className="w-4 h-4" />
                {t("stockAdjustment.list.actions.reject")}
              </DropdownMenuItem>

              <DropdownMenuSeparator />
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <div>
            <h1 className="text-xl md:text-2xl text-primary font-bold mb-1">
              {t("stockAdjustment.list.title")}
            </h1>
            <p className="mt-0 text-sm text-slate-500">
              {t("stockAdjustment.list.subtitle")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5" /> {t("stockAdjustment.list.exit")}
            </Button>
            <Button
              // onClick={onExport}
              // disabled={isExporting}
              variant="outline"
              className="border-gray-300 hover:border-red-500 hover:bg-red-500 hover:text-white"
            >
              <FiDownload className="w-4 h-4" />
              <span className="ms-1 text-sm">{t("stockAdjustment.list.export")}</span>
            </Button>
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/stockAdjustment/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("stockAdjustment.list.newAdjustment")}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 my-6">
          {[
            {
              title: t("stockAdjustment.list.stats.totalAdjustment"),
              amount: stats.inStock,
              icon: SlidersHorizontal,
              bgColor: "bg-blue-50 border border-blue-100 text-[#2563eb]",
            },
            {
              title: t("stockAdjustment.list.stats.damage"),
              amount: stats.lowStock,
              icon: ShieldAlert,
              bgColor: "bg-red-50 border border-red-100 text-[#ef4444]",
            },
            {
              title: t("stockAdjustment.list.stats.expiry"),
              amount: stats.outStock,
              icon: CalendarX2,
              bgColor: "bg-orange-50 border border-orange-100 text-[#f59e0b]",
            },
            {
              title: t("stockAdjustment.list.stats.physicalCount"),
              amount: `$ ${stats.totalSale.toLocaleString("en-US")}`,
              icon: ClipboardCheck,
              bgColor: "bg-green-50 border border-green-100 text-[#16a34a]",
            },
            {
              title: t("stockAdjustment.list.stats.stockCorrection"),
              amount: `$ ${stats.totalSale.toLocaleString("en-US")}`,
              icon: Wrench,
              bgColor: "bg-cyan-50 border border-cyan-100 text-[#0891b2]",
            },
            {
              title: t("stockAdjustment.list.stats.pendingApproval"),
              amount: `$ ${stats.totalSale.toLocaleString("en-US")}`,
              icon: Clock3,
              bgColor: "bg-amber-50 border border-amber-100 text-[#eab308]",
            },
          ].map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="flex items-center gap-5 p-6 bg-white rounded-2xl border border-gray-100 shadow-[0_2px_8px_-3px_rgba(0,0,0,0.05)] transition-all duration-300 hover:shadow-md"
              >
                <div
                  className={`w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center shrink-0 ${item.bgColor}`}
                >
                  <Icon className="w-7 h-7 md:w-8 md:h-8" />
                </div>
                <div className="flex flex-col">
                  <p className="lg:text-xs font-normal text-[#747474] mb-2">
                    {item.title}
                  </p>
                  <p className="text-primary text-sm md:text-xl font-semibold">
                    <bdi>{item.amount}</bdi>
                  </p>
                  <span className="text-[11px] md:text-xs text-gray-400 font-normal">
                    {item.subtext}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="bg-white rounded-md mt-6 grid grid-cols-1">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-bold text-primary whitespace-nowrap">
                {t("stockAdjustment.list.adjustmentsHeading")}
              </h1>
            </div>
          </div>

          {/* <TableSkeleton rows={6} columns={5} /> */}

          <DataTable
            columns={columns}
            data={paginatedData}
            height="auto"
            cardShow="true"
            showGlobalSearch={false}
            showSearchAndFilter={false}
            // onSearchChange={handleSearchChange}
          />
        </div>
      </div>
    </>
  );
};

export default StockAdjustment;
