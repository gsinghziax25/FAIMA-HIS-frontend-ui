"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/Dialog";
import { useDirection } from "@/context/DirectionContext";
import { useT } from "@/lib/i18n/useT";
import { useSocialAccounts } from "@/hooks/useSocialAccounts";
import { Link2 } from "lucide-react";
import { FaUserGroup } from "react-icons/fa6";
import DataTable from "@/components/reuseableComponents/DataTable";
import SocialPlatformIcon from "@/components/social/SocialPlatformIcon";

export default function SocialAccountsPage() {
  const [disconnectingAccount, setDisconnectingAccount] = useState(null);
  const { direction } = useDirection();
  const t = useT("crm");
  const {
    accounts,
    isLoadingAccounts,
    isAccountsError,
    pendingAccountKey,
    connectionMessage,
    isReady,
    redirectingPlatform,
    startFacebookOAuth,
    startInstagramOAuth,
    startSnapchatOAuth,
    startGoogleAdsOAuth,
    disconnect,
  } = useSocialAccounts();

  if (!isReady)
    return (
      <div className="p-6 text-sm text-slate-500">
        {t("connections.loading")}
      </div>
    );

  const availableAccounts = accounts.filter((account) =>
    ["facebook", "instagram", "snapchat", "googleAds"].includes(account.id)
  );

  const connectedAccounts = availableAccounts.filter(
    (account) => account.fromApi && account.connected
  );
  const connect = (account) => {
    if (account.id === "snapchat") return startSnapchatOAuth;
    if (account.id === "facebook") return startFacebookOAuth;
    if (account.id === "instagram") return startInstagramOAuth;
    if (account.id === "googleAds") return startGoogleAdsOAuth;
  };
  const labels = {
    description: (account) =>
      t("connections.connectDescription", { name: account.name }),
    connected: t("connections.status.connected"),
    expired: t("connections.status.expired"),
    disconnected: t("connections.status.disconnected"),
    accountConnected: t("connections.accountConnected"),
    disconnect: t("connections.disconnect"),
    reconnect: t("connections.reconnect"),
    noAccount: t("connections.noAccount"),
    publishingUnavailable: t("connections.publishingUnavailable"),
    comingSoon: t("connections.comingSoon"),
    connect: (account) => {
      if (redirectingPlatform === account.id)
        return t("connections.connecting");
      if (account.id === "facebook") return t("connections.connectFacebook");
      if (account.id === "instagram") return t("connections.connectInstagram");
      if (account.id === "snapchat") return t("connections.connectSnapchat");
      if (account.id === "googleAds") return t("connections.connectGoogleAds");

      return t("connections.reconnect");
    },
  };

  const columns = [
    {
      header: t("connections.platform"),
      accessor: "name",
      render: (account) => (
        <span className="flex items-center gap-3">
          <SocialPlatformIcon account={account} small />
          {account.name}
        </span>
      ),
    },
    { header: t("connections.accountName"), accessor: "accountName" },
    {
      header: t("connections.accountId"),
      accessor: "adAccountId",
      render: (account) => account.adAccountId || "-",
    },
    {
      header: t("connections.accountStatus"),
      accessor: "statusLabel",
      render: (account) => (
        <span
          className={`inline-flex whitespace-nowrap rounded-md border px-2 py-1 text-xs font-medium ${
            statusStyles[account.status]
          }`}
        >
          {account.statusLabel}
        </span>
      ),
    },
  ];
  const tableData = connectedAccounts.map((account) => ({
    ...account,
    statusLabel: labels[account.status],
  }));

  return (
    <div className="w-full px-2 py-3 sm:px-5" dir={direction}>
      <div className="mb-6 flex items-center gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-slate-100 bg-slate-100 text-[#446986]">
          <Link2 className="h-7 w-7" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-[#162d43]">
            {t("connections.title")}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {t("connections.subtitle")}
          </p>
        </div>
      </div>

      {isLoadingAccounts && (
        <p role="status" className="mb-5 text-sm text-slate-500">
          {t("connections.loading")}
        </p>
      )}
      {isAccountsError && (
        <p role="alert" className="mb-5 text-sm text-red-500">
          {t("connections.loadFailed")}
        </p>
      )}
      {connectionMessage && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          {connectionMessage}
        </div>
      )}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        {["facebook", "instagram", "googleAds", "tiktok", "snapchat"]
          .flatMap((id) => accounts.filter((account) => account.id === id))
          .map((account) => (
            <SocialAccountCard
              key={account.accountKey}
              account={account}
              comingSoon={
                !availableAccounts.some(({ id }) => id === account.id)
              }
              labels={labels}
              disabled={
                Boolean(redirectingPlatform) ||
                Boolean(pendingAccountKey) ||
                isLoadingAccounts
              }
              onConnect={connect(account)}
              onDisconnect={() => setDisconnectingAccount(account)}
            />
          ))}
      </div>
      <section aria-labelledby="connected-accounts-title" className="min-w-0">
        <div className="mb-4 flex items-center gap-3 rounded-xl bg-gradient-to-r from-[#f8fbff] to-[#f1f7ff] px-4 py-4 rtl:bg-gradient-to-l">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf3ff] text-[#2684ff]">
            <FaUserGroup className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <h2
                id="connected-accounts-title"
                className="text-base font-bold text-[#172f54]"
              >
                {t("connections.connectedAccounts")}
              </h2>
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#eaf2fc] px-2 text-[11px] font-semibold text-[#3c5980]">
                {connectedAccounts.length}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              {t("connections.connectedAccountsSubtitle")}
            </p>
          </div>
        </div>
        <DataTable
          columns={columns}
          data={isAccountsError ? [] : tableData}
          loading={isLoadingAccounts}
          pageName={t("connections.connectedAccounts")}
          showSearchAndFilter={false}
          showGlobalSearch={false}
          pagination={true}
          notfound={
            isAccountsError
              ? t("connections.loadFailed")
              : t("connections.noConnectedAccounts")
          }
        />
      </section>
      {/* disconnect confirmation dialog */}
      <Dialog
        open={Boolean(disconnectingAccount)}
        onOpenChange={(open) => {
          if (!open && !pendingAccountKey) setDisconnectingAccount(null);
        }}
      >
        <DialogContent className="max-w-md p-6" showCloseButton={false}>
          <DialogTitle className="text-lg font-semibold text-[#162d43]">
            {t("connections.disconnectTitle", {
              name: disconnectingAccount?.accountName,
            })}
          </DialogTitle>
          <DialogDescription>
            {t("connections.disconnectConfirm", {
              name: disconnectingAccount?.accountName,
            })}
          </DialogDescription>
          {connectionMessage && (
            <p role="alert" className="text-sm text-red-500">
              {connectionMessage}
            </p>
          )}
          <div className="mt-2 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              autoFocus
              disabled={Boolean(pendingAccountKey)}
              onClick={() => setDisconnectingAccount(null)}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              variant="danger"
              disabled={Boolean(pendingAccountKey) || isLoadingAccounts}
              onClick={async () => {
                if (!disconnectingAccount) return;
                const success = await disconnect(disconnectingAccount);
                if (success) setDisconnectingAccount(null);
              }}
            >
              {t("connections.disconnect")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const statusStyles = {
  connected: "border-transparent bg-[#d8f5e3] text-[#0cba63]",
  expired: "border-amber-200 bg-amber-50 text-amber-700",
  disconnected: "border-slate-200 bg-slate-100 text-slate-600",
};

function SocialAccountCard({
  account,
  labels,
  disabled,
  onConnect,
  onDisconnect,
  comingSoon = false,
}) {
  const visibleStatus = comingSoon ? "disconnected" : account.status;
  const canDisconnect = !comingSoon && account.connected;
  return (
    <article
      aria-label={account.name}
      className={`flex min-w-0 flex-col rounded-xl border p-5 shadow-sm ${
        account.connected
          ? account.id === "instagram"
            ? "border-pink-100 bg-gradient-to-br from-pink-50/70 to-white"
            : "border-blue-100 bg-gradient-to-br from-blue-50/70 to-white"
          : "border-slate-100 bg-white"
      }`}
    >
      <div className="flex items-start gap-3">
        <SocialPlatformIcon account={account} />
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-[#162d43]">
            {account.name}
          </h3>
          <p className="mt-1 text-sm leading-5 text-slate-500">
            {labels.description(account)}
          </p>
        </div>
      </div>
      <div className="mt-4 text-center">
        <span
          className={`inline-flex min-h-[22px] items-center justify-center rounded-lg border px-3 py-0.5 text-xs font-medium leading-4 ${statusStyles[visibleStatus]}`}
        >
          {comingSoon ? labels.comingSoon : labels[visibleStatus]}
        </span>
      </div>
      <div className="my-5 min-h-10 text-center">
        <p className="break-words text-sm font-medium text-slate-700">
          {account.fromApi ? account.accountName : labels.noAccount}
        </p>

        {account.adAccountId && (
          <p className="mt-1 break-all text-xs text-slate-500">
            Account ID: {account.adAccountId}
          </p>
        )}
      </div>
      <Button
        type="button"
        variant={canDisconnect ? "outline" : "danger"}
        disabled={disabled || comingSoon}
        onClick={canDisconnect ? onDisconnect : onConnect}
        className={`mt-auto w-full text-xs hover:scale-100 ${
          canDisconnect
            ? "border-slate-200 bg-white/70 text-slate-600 hover:bg-red-50 hover:text-red-500"
            : ""
        }`}
      >
        <Link2 className="h-4 w-4" />
        {canDisconnect
          ? labels.disconnect
          : comingSoon
          ? labels.comingSoon
          : labels.connect(account)}
      </Button>
    </article>
  );
}
