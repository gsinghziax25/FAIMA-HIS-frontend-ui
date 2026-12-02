"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeftRight, Inbox, RefreshCw, UserRoundSearch } from "lucide-react";
import PageWrapper from "@/components/layout/PageWrapper";
import { useGetDoctorInboxSummaryQuery } from "@/features/api/doctorInboxApi";
import { getAuthContext } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";
import { useInboxIdentity } from "./components/useInboxIdentity";
import InboxFolders, { FOLDERS } from "./components/InboxFolders";
import ResultsFolder from "./components/ResultsFolder";
import CriticalAlertsFolder from "./components/CriticalAlertsFolder";
import ReferralsFolder from "./components/ReferralsFolder";
import HandoffsFolder from "./components/HandoffsFolder";
import FollowUpsFolder from "./components/FollowUpsFolder";
import DoctorPickerDialog, { DoctorAvatar } from "./components/DoctorPickerDialog";

const FOLDER_IDS = FOLDERS.map((f) => f.id);
// Critical alerts are routed to a user, not a provider, and the provider master
// record carries no user id — so a delegate cannot see a doctor's alerts.
const PROXY_FOLDERS = FOLDERS.filter((f) => f.id !== "critical");
const PROXY_STORAGE_KEY = "doctorInbox.proxyDoctor";

const readStoredDoctor = () => {
  try {
    const raw = sessionStorage.getItem(PROXY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const storeDoctor = (doctor) => {
  try {
    sessionStorage.setItem(PROXY_STORAGE_KEY, JSON.stringify(doctor));
  } catch {
    // Storage unavailable: the choice just won't survive a reload.
  }
};

// Doctor Inbox — one worklist for everything that needs the logged-in doctor's
// attention: results to review, critical-value alerts, incoming referrals and
// handoffs, due and overdue follow-ups. Modelled on Epic In Basket (folder list
// with counts + item list + one-click actions) and Oracle Health's Message
// Center. Version 1 aggregates existing clinical sources; it has no messaging.
export default function DoctorInboxPage() {
  const t = useT("opd");
  const { time } = useLocaleFormat();
  const searchParams = useSearchParams();
  const ownIdentity = useInboxIdentity();

  // Role lives in localStorage, so it is read after mount to avoid a hydration mismatch.
  const [role, setRole] = useState(undefined);
  const [proxyDoctor, setProxyDoctor] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    const currentRole = getAuthContext()?.role ?? null;
    setRole(currentRole);
    if (currentRole !== "Doctor") {
      const stored = readStoredDoctor();
      setProxyDoctor(stored);
      setPickerOpen(!stored);
    }
  }, []);

  const roleResolved = role !== undefined;
  const isProxy = roleResolved && role !== "Doctor";

  const identity = useMemo(() => {
    if (!isProxy) return ownIdentity;
    return {
      providerId: proxyDoctor?.id ?? null,
      // Queries are scoped by the doctor's provider id only; actions (review,
      // acknowledge) are still recorded against the user doing them.
      userId: null,
      actorUserId: ownIdentity.userId,
      isResolving: false,
    };
  }, [isProxy, proxyDoctor, ownIdentity]);
  const { userId, providerId } = identity;

  const folders = isProxy ? PROXY_FOLDERS : FOLDERS;
  const folderIds = folders.map((f) => f.id);
  const initialFolder = searchParams.get("folder");
  const [folder, setFolder] = useState(
    FOLDER_IDS.includes(initialFolder) ? initialFolder : "results"
  );
  const activeFolder = folderIds.includes(folder) ? folder : "results";
  const [refreshKey, setRefreshKey] = useState(0);

  const summaryQuery = useGetDoctorInboxSummaryQuery(
    { providerId, userId },
    {
      skip: !roleResolved || (!providerId && !userId),
      pollingInterval: 60000,
      refetchOnMountOrArgChange: true,
    }
  );
  const summary = summaryQuery.data?.data ?? summaryQuery.data ?? null;

  const refreshSummary = () => summaryQuery.refetch();
  const refreshAll = () => {
    setRefreshKey((k) => k + 1);
    summaryQuery.refetch();
  };

  const confirmDoctor = (doctor) => {
    setProxyDoctor(doctor);
    storeDoctor(doctor);
    setPickerOpen(false);
    setRefreshKey((k) => k + 1);
  };

  const folderKey = `${activeFolder}-${providerId}-${refreshKey}`;
  const folderProps = { identity, onChanged: refreshSummary };
  const activeCount =
    summary?.[folders.find((f) => f.id === activeFolder)?.countKey] ?? 0;

  const noIdentity =
    roleResolved && !isProxy && !identity.isResolving && !providerId && !userId;
  const awaitingDoctor = isProxy && !proxyDoctor;
  const canShowInbox = roleResolved && !noIdentity && !awaitingDoctor;

  return (
    <PageWrapper>
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#446986]/10 text-[#446986]">
            <Inbox size={22} />
          </span>
          <div className="min-w-0">
            <h1 className="text-xl font-semibold text-slate-800">
              {t("doctorInbox.title")}
            </h1>
            <p className="text-sm text-slate-500">
              {isProxy
                ? t("doctorInbox.proxy.subtitle")
                : t("doctorInbox.subtitle")}
            </p>
          </div>
        </div>
        {canShowInbox ? (
          <div className="flex items-center gap-3 text-xs text-slate-500">
            {summaryQuery.fulfilledTimeStamp ? (
              <span>
                {t("doctorInbox.updatedAt", {
                  time: time(new Date(summaryQuery.fulfilledTimeStamp).toISOString()),
                })}
              </span>
            ) : null}
            <button
              type="button"
              onClick={refreshAll}
              className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw
                size={14}
                className={summaryQuery.isFetching ? "animate-spin" : undefined}
              />
              {t("doctorInbox.refresh")}
            </button>
          </div>
        ) : null}
      </header>

      {isProxy && proxyDoctor ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#446986]/25 bg-[#446986]/5 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <DoctorAvatar doctor={proxyDoctor} size="h-10 w-10 text-sm" />
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wide text-[#446986]">
                {t("doctorInbox.proxy.viewingAs")}
              </p>
              <p className="truncate text-sm font-semibold text-slate-800">
                <bdi>{proxyDoctor.providerName}</bdi>
                {proxyDoctor.specializationName ? (
                  <span className="font-normal text-slate-500">
                    {" · "}
                    <bdi>{proxyDoctor.specializationName}</bdi>
                  </span>
                ) : null}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="inline-flex items-center gap-2 rounded-md border border-[#446986]/40 bg-white px-3 py-1.5 text-sm font-medium text-[#446986] hover:bg-[#446986]/10"
          >
            <ArrowLeftRight size={14} />
            {t("doctorInbox.proxy.change")}
          </button>
        </div>
      ) : null}

      {!roleResolved ? null : noIdentity ? (
        <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
          {t("doctorInbox.noProvider")}
        </div>
      ) : awaitingDoctor ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-lg border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <UserRoundSearch className="text-slate-400" size={40} />
          <div>
            <p className="text-base font-semibold text-slate-700">
              {t("doctorInbox.proxy.noDoctorTitle")}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {t("doctorInbox.proxy.noDoctorBody")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="mt-2 rounded-md bg-[#446986] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3a5a73]"
          >
            {t("doctorInbox.proxy.selectDoctor")}
          </button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-[16rem_1fr]">
          <div className="lg:sticky lg:top-4">
            <InboxFolders
              folders={folders}
              selected={activeFolder}
              onSelect={setFolder}
              summary={summary}
            />
          </div>
          <section
            aria-live="polite"
            className="min-w-0 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <h2 className="text-lg font-semibold text-slate-700">
                {t(`doctorInbox.folders.${activeFolder}`)}
              </h2>
              {activeCount > 0 ? (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">
                  <bdi>{activeCount}</bdi>
                </span>
              ) : null}
            </div>
            {activeFolder === "results" ? (
              <ResultsFolder key={folderKey} {...folderProps} />
            ) : null}
            {activeFolder === "critical" ? (
              <CriticalAlertsFolder key={folderKey} {...folderProps} />
            ) : null}
            {activeFolder === "referrals" ? (
              <ReferralsFolder key={folderKey} {...folderProps} />
            ) : null}
            {activeFolder === "handoffs" ? (
              <HandoffsFolder key={folderKey} {...folderProps} />
            ) : null}
            {activeFolder === "followUps" ? (
              <FollowUpsFolder key={folderKey} {...folderProps} mode="due" />
            ) : null}
            {activeFolder === "overdue" ? (
              <FollowUpsFolder key={folderKey} {...folderProps} mode="overdue" />
            ) : null}
          </section>
        </div>
      )}

      {isProxy ? (
        <DoctorPickerDialog
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          initialDoctor={proxyDoctor}
          onConfirm={confirmDoctor}
        />
      ) : null}
    </PageWrapper>
  );
}
