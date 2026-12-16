
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { getSites } from "../services/siteService";
import { getEntryExit } from "../services/analyticsService";
import { getTodayDate, getUtcRange } from "../utils/dateUtils";
import { useSiteStore } from "../store/siteStore";


import "../styles/crowdEntries.css";

const PAGE_SIZE = 10;

function getVisiblePages(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 3) {
    return [1, 2, 3, "...", totalPages];
  }

  if (currentPage >= totalPages - 2) {
    return [1, "...", totalPages - 2, totalPages - 1, totalPages];
  }

  return [
    1,
    "...",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "...",
    totalPages,
  ];
}

function CrowdEntries() {
  const [pageNumber, setPageNumber] = useState(1);

  // Shared site and date state
  const selectedSiteId = useSiteStore(
    (state) => state.selectedSiteId
  );

  const startDate = useSiteStore((state) => state.startDate);
  const endDate = useSiteStore((state) => state.endDate);
  const setDateRange = useSiteStore((state) => state.setDateRange);

  // Fetch sites
  const {
    data: sites = [],
    isLoading: sitesLoading,
    isError: sitesError,
  } = useQuery({
    queryKey: ["sites"],
    queryFn: getSites,
  });

  // Determine active site
  const activeSiteId = sites.some(
    (site) => site.siteId === selectedSiteId
  )
    ? selectedSiteId
    : sites[0]?.siteId;

  const activeSite = sites.find(
    (site) => site.siteId === activeSiteId
  );

  // Use the selected site's timezone
  const timeZone = activeSite?.timezone;
  const today = timeZone ? getTodayDate(timeZone) : "";

  // Shared date range
  const effectiveStartDate = startDate || today;
  const effectiveEndDate = endDate || today;

  const dateRange =
    timeZone &&
    effectiveStartDate &&
    effectiveEndDate &&
    effectiveStartDate <= effectiveEndDate &&
    effectiveEndDate <= today
      ? getUtcRange(
          effectiveStartDate,
          effectiveEndDate,
          timeZone
        )
      : null;

  // API parameters
  const params = {
    siteId: activeSiteId,
    ...dateRange,
    pageSize: PAGE_SIZE,
    pageNumber,
  };

  // Fetch visitor records
  const {
    data,
    isLoading: entriesLoading,
    isError: entriesError,
  } = useQuery({
    queryKey: ["entries", params],
    queryFn: () => getEntryExit(params),
    enabled: Boolean(activeSiteId && dateRange),
  });

  useEffect(() => {
  setPageNumber(1);
  }, [activeSiteId]);

  if (sitesLoading) {
    return <p className="entries-message">Loading sites...</p>;
  }

  if (sitesError) {
    return (
      <p className="entries-message entries-error">
        Unable to load sites.
      </p>
    );
  }

  const records = data?.records || [];
  const totalPages = data?.totalPages || 1;

  return (
    <div className="entries-page">
      <div className="entries-toolbar">
        <h2>Overview</h2>

        <div className="date-range-controls">
          <label>
            From
            <input
              type="date"
              value={effectiveStartDate}
              max={effectiveEndDate}
              onChange={(event) => {
                setDateRange(
                  event.target.value,
                  effectiveEndDate
                );
                setPageNumber(1);
              }}
            />
          </label>

          <label>
            To
            <input
              type="date"
              value={effectiveEndDate}
              min={effectiveStartDate}
              max={today}
              onChange={(event) => {
                setDateRange(
                  effectiveStartDate,
                  event.target.value
                );
                setPageNumber(1);
              }}
            />
          </label>
        </div>
      </div>

      <div className="entries-card">
        {entriesLoading ? (
          <p className="entries-message">
            Loading visitor records...
          </p>
        ) : entriesError ? (
          <p className="entries-message entries-error">
            Unable to load visitor records.
          </p>
        ) : !dateRange ? (
          <p className="entries-message">
            Please select a valid date range.
          </p>
        ) : records.length === 0 ? (
          <p className="entries-message">
            No visitor records available for this site and date range.
          </p>
        ) : (
          <div className="table-wrapper">
            <table className="entries-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Sex</th>
                  <th>Entry</th>
                  <th>Exit</th>
                  <th>Dwell Time</th>
                </tr>
              </thead>

              <tbody>
                {records.map((record, index) => (
                  <tr key={record.personId || index}>
                    <td>{record.personName || "—"}</td>
                    <td>{record.gender || "—"}</td>
                    <td>{record.entryLocal || "—"}</td>
                    <td>{record.exitLocal || "—"}</td>
                    <td>
                      {record.dwellMinutes != null
                        ? `${Math.floor(
                            record.dwellMinutes
                          )} min`
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="entries-pagination">
          <button
            className="pagination-arrow"
            disabled={pageNumber <= 1 || entriesLoading}
            onClick={() =>
              setPageNumber((page) => page - 1)
            }
            aria-label="Previous page"
          >
            ‹
          </button>

          {getVisiblePages(pageNumber, totalPages).map(
            (page, index) =>
              page === "..." ? (
                <span
                  className="pagination-ellipsis"
                  key={`ellipsis-${index}`}
                >
                  …
                </span>
              ) : (
                <button
                  key={page}
                  className={`pagination-number ${
                    pageNumber === page ? "active" : ""
                  }`}
                  disabled={entriesLoading}
                  onClick={() => setPageNumber(page)}
                >
                  {page}
                </button>
              )
          )}

          <button
            className="pagination-arrow"
            disabled={
              pageNumber >= totalPages || entriesLoading
            }
            onClick={() =>
              setPageNumber((page) => page + 1)
            }
            aria-label="Next page"
          >
            ›
          </button>
        </div>
      </div>
    </div>
  );
}

export default CrowdEntries;
