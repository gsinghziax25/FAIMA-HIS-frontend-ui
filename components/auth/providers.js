"use client";

import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { store, persistor } from "@/store";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AuthInitializer from "@/components/auth/AuthInitializer";
import { mergeCampaignWizard } from "@/features/slices/campaignWizardSlice";
import { SOCIAL_STORAGE } from "@/components/social/socialAccountConfig";

const queryClient = new QueryClient();

const OLD_CAMPAIGN_WIZARD_KEY = "campaign_wizard_context";

function migrateOldLocalStorage() {
  try {
    for (const platform of ["facebook", "instagram"]) {
      const keys = SOCIAL_STORAGE[platform];
      localStorage.removeItem(keys.details);
      localStorage.removeItem(keys.name);
      localStorage.removeItem(keys.token);
    }

    localStorage.removeItem("persist:socialConnections");

    const rawWizard = localStorage.getItem(OLD_CAMPAIGN_WIZARD_KEY);
    if (rawWizard) {
      store.dispatch(mergeCampaignWizard(JSON.parse(rawWizard)));
      localStorage.removeItem(OLD_CAMPAIGN_WIZARD_KEY);
    }
  } catch {
    // Unreadable old data is simply ignored.
  }
}

export function AppProvider({ children }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <Provider store={store}>
      <PersistGate
        loading={null}
        persistor={persistor}
        onBeforeLift={migrateOldLocalStorage}
      >
        <QueryClientProvider client={queryClient}>
          {/* Only run this after hydration */}
          {mounted && <AuthInitializer />}

          {children}
        </QueryClientProvider>
      </PersistGate>
    </Provider>
  );
}
