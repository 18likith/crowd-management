
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { getSites } from "../services/siteService";
import { getEntryExit } from "../services/analyticsService";
import { getTodayDate, getUtcRange } from "../utils/dateUtils";
import { useSiteStore } from "../store/siteStore";

import "../styles/crowdEntries.css";

const PAGE_SIZE = 10;

function CrowdEntries() {
  const [pageNumber, setPageNumber] = useState(1);

  // Shared site and date state
  const selectedSiteId = useSiteStore(
    (state) => state.selectedSiteId
  );

  const setSelectedSiteId = useSiteStore(
    (state) => state.setSelectedSiteId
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

  // Calculate date range using selected site's timezone
  const timeZone = activeSite?.timezone;
  const today = timeZone ? getTodayDate(timeZone) : "";

  const effectiveStartDate = startDate || today;
  const effectiveEndDate = endDate || today;

  const dateRange =
    timeZone &&
    effectiveStartDate &&
    effectiveEndDate &&
    effectiveStartDate <= effectiveEndDate &&
    effectiveEndDate <= today
      ? getUtcRange(effectiveStartDate, effectiveEndDate, timeZone)
      : null;

  // API parameters
  const params = {
    siteId: activeSiteId,
    ...dateRange,
    pageSize: PAGE_SIZE,
    pageNumber,
  };

  const {
    data,
    isLoading: entriesLoading,
    isError: entriesError,
  } = useQuery({
    queryKey: ["entries", params],
    queryFn: () => getEntryExit(params),
    enabled: Boolean(activeSiteId && dateRange),
  });

  if (sitesLoading) return <p>Loading sites...</p>;
  if (sitesError) return <p>Unable to load sites.</p>;

  const records = data?.records || [];
  const totalPages = data?.totalPages || 1;
  const totalRecords = data?.totalRecords || 0;

  return (
    <div className="entries-page">
      <div className="entries-toolbar">
        <div>
          <h2>Crowd Entries</h2>
          <p>View and monitor visitor entry and exit records.</p>
        </div>

        <div className="date-range-controls">
          <label>
            From
            <input
              type="date"
              value={effectiveStartDate}
              max={effectiveEndDate}
              onChange={(event) => {
                setDateRange(event.target.value, effectiveEndDate);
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
                setDateRange(effectiveStartDate, event.target.value);
                setPageNumber(1);
              }}
            />
          </label>

          <select
            value={activeSiteId || ""}
            onChange={(event) => {
              setSelectedSiteId(event.target.value);
              setPageNumber(1);
            }}
          >
            {sites.map((site) => (
              <option key={site.siteId} value={site.siteId}>
                {site.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="entries-card">
        <div className="entries-card-header">
          <h3>Visitor Records</h3>
          <span>{totalRecords} records</span>
        </div>

        {entriesLoading ? (
          <p className="entries-message">Loading visitor records...</p>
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
                  <th>Visitor Name</th>
                  <th>Gender</th>
                  <th>Entry Time</th>
                  <th>Exit Time</th>
                  <th>Dwell Time</th>
                </tr>
              </thead>

              <tbody>
                {records.map((record) => (
                  <tr key={record.personId}>
                    <td>{record.personName || "—"}</td>
                    <td>{record.gender || "—"}</td>
                    <td>{record.entryLocal || "—"}</td>
                    <td>{record.exitLocal || "—"}</td>
                    <td>
                      {record.dwellMinutes != null
                        ? `${record.dwellMinutes} min`
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="entries-pagination">
          <span>
            Page {pageNumber} of {totalPages}
          </span>

          <div>
            <button
              disabled={pageNumber <= 1 || entriesLoading}
              onClick={() => setPageNumber((page) => page - 1)}
            >
              Previous
            </button>

            <button
              disabled={pageNumber >= totalPages || entriesLoading}
              onClick={() => setPageNumber((page) => page + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CrowdEntries;
