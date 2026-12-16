
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useSiteStore = create(
  persist(
    (set) => ({
      selectedSiteId: "",
      startDate: "",
      endDate: "",

      setSelectedSiteId: (siteId) =>
        set({ selectedSiteId: siteId }),

      setDateRange: (startDate, endDate) =>
        set({ startDate, endDate }),
    }),
    {
      name: "crowd-management-preferences",
      partialize: (state) => ({
        selectedSiteId: state.selectedSiteId,
        startDate: state.startDate,
        endDate: state.endDate,
      }),
    }
  )
);
