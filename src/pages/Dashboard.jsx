
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from "recharts";

import { getSites } from "../services/siteService";
import {
  getFootfall,
  getDwell,
  getOccupancy,
  getDemographics,
} from "../services/analyticsService";

import {
  connectSocket,
  disconnectSocket,
} from "../services/socketService";

import { getTodayDate, getUtcRange } from "../utils/dateUtils";
import { useSiteStore } from "../store/siteStore";

import "../styles/dashboard.css";

function getPreviousDate(date) {
  const previousDay = new Date(`${date}T00:00:00Z`);
  previousDay.setUTCDate(previousDay.getUTCDate() - 1);
  return previousDay.toISOString().slice(0, 10);
}

function getPercentageChange(current, previous) {
  if (
    current == null ||
    previous == null ||
    !Number.isFinite(Number(current)) ||
    !Number.isFinite(Number(previous)) ||
    Number(previous) <= 0
  ) {
    return null;
  }

  return ((Number(current) - Number(previous)) / Number(previous)) * 100;
}

function ComparisonIndicator({ value, loading }) {
  if (loading) {
    return <span className="comparison-text">Comparing...</span>;
  }

  if (value === null || !Number.isFinite(value)) {
    return (
      <span className="comparison-text">
        No comparison available
      </span>
    );
  }

  const isIncrease = value > 0;
  const isUnchanged = value === 0;

  return (
    <div
      className={`comparison-indicator ${
        isUnchanged ? "neutral" : isIncrease ? "increase" : "decrease"
      }`}
    >
      <span>{isIncrease ? "↑" : isUnchanged ? "–" : "↓"}</span>
      <strong>{Math.abs(value).toFixed(1)}%</strong>
      <span>
        {isUnchanged
          ? "Same as yesterday"
          : isIncrease
            ? "More than yesterday"
            : "Less than yesterday"}
      </span>
    </div>
  );
}

function formatChartTime(value) {
  if (!value) return "";

  const parts = value.split(" ");
  return parts[1]?.slice(0, 5) || value;
}



function Dashboard() {
  const [liveOccupancy, setLiveOccupancy] = useState(null);
  const [recentAlerts, setRecentAlerts] = useState([]);

  const selectedSiteId = useSiteStore(
    (state) => state.selectedSiteId
  );

  const startDate = useSiteStore((state) => state.startDate);
  const endDate = useSiteStore((state) => state.endDate);
  const setDateRange = useSiteStore((state) => state.setDateRange);

  const {
    data: sites = [],
    isLoading: sitesLoading,
    isError: sitesError,
  } = useQuery({
    queryKey: ["sites"],
    queryFn: getSites,
  });

  const activeSiteId = sites.some(
    (site) => site.siteId === selectedSiteId
  )
    ? selectedSiteId
    : sites[0]?.siteId;

  const activeSite = sites.find(
    (site) => site.siteId === activeSiteId
  );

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

  const isTodaySelected =
    effectiveStartDate === today &&
    effectiveEndDate === today;

  const yesterday = today ? getPreviousDate(today) : "";

  const yesterdayRange =
    timeZone && yesterday
      ? getUtcRange(yesterday, yesterday, timeZone)
      : null;

  const yesterdayParams = {
    siteId: activeSiteId,
    ...yesterdayRange,
  };

  const analyticsParams = {
    siteId: activeSiteId,
    ...dateRange,
  };

  const queryOptions = {
    enabled: Boolean(activeSiteId && dateRange),
  };

  // Socket.IO integration
  useEffect(() => {
    if (!activeSiteId) return;

    setLiveOccupancy(null);
    setRecentAlerts([]);

    let socket;

    try {
      socket = connectSocket();
    } catch (error) {
      console.error("Unable to connect to socket:", error.message);
      return;
    }

    const handleLiveOccupancy = (data) => {
      if (data.siteId !== activeSiteId) return;
      setLiveOccupancy(data.siteOccupancy);
    };

    const handleAlert = (data) => {
      if (data.siteId !== activeSiteId) return;

      setRecentAlerts((previousAlerts) =>
        [
          {
            ...data,
            receivedAt: Date.now(),
          },
          ...previousAlerts,
        ].slice(0, 10)
      );
    };

    socket.on("live_occupancy", handleLiveOccupancy);
    socket.on("alert", handleAlert);

    return () => {
      socket.off("live_occupancy", handleLiveOccupancy);
      socket.off("alert", handleAlert);
      disconnectSocket();
    };
  }, [activeSiteId]);

  // Analytics queries
  const { data: footfall, isLoading: footfallLoading } = useQuery({
    queryKey: ["footfall", analyticsParams],
    queryFn: () => getFootfall(analyticsParams),
    ...queryOptions,
  });

  const { data: dwell, isLoading: dwellLoading } = useQuery({
    queryKey: ["dwell", analyticsParams],
    queryFn: () => getDwell(analyticsParams),
    ...queryOptions,
  });

  const {
    data: yesterdayFootfall,
    isLoading: yesterdayFootfallLoading,
  } = useQuery({
    queryKey: ["footfall", "yesterday", yesterdayParams],
    queryFn: () => getFootfall(yesterdayParams),
    enabled: Boolean(activeSiteId && yesterdayRange && isTodaySelected),
  });

  const {
    data: yesterdayDwell,
    isLoading: yesterdayDwellLoading,
  } = useQuery({
    queryKey: ["dwell", "yesterday", yesterdayParams],
    queryFn: () => getDwell(yesterdayParams),
    enabled: Boolean(activeSiteId && yesterdayRange && isTodaySelected),
  });

  const { data: occupancy, isLoading: occupancyLoading } = useQuery({
    queryKey: ["occupancy", analyticsParams],
    queryFn: () => getOccupancy(analyticsParams),
    ...queryOptions,
  });

  const { data: demographics, isLoading: demographicsLoading } = useQuery({
    queryKey: ["demographics", analyticsParams],
    queryFn: () => getDemographics(analyticsParams),
    ...queryOptions,
  });

  const footfallChange = isTodaySelected
    ? getPercentageChange(
        footfall?.footfall,
        yesterdayFootfall?.footfall
      )
    : null;

  const dwellChange = isTodaySelected
    ? getPercentageChange(
        dwell?.avgDwellMinutes,
        yesterdayDwell?.avgDwellMinutes
      )
    : null;

  if (sitesLoading) return <p>Loading sites...</p>;
  if (sitesError) return <p>Unable to load sites.</p>;

  // Chart data
  // const occupancyData = (occupancy?.buckets || []).map((bucket) => ({
  //   time: bucket.local,
  //   occupancy: bucket.avg,
  // }));
  // console.log("Occupancy API buckets:", occupancy?.buckets);
  
// const occupancyData = (occupancy?.buckets || []).map((bucket) => ({
//   time: bucket.local,
//   occupancy: bucket.avg === 0 ? null : bucket.avg,
// }));


const occupancyBuckets = occupancy?.buckets || [];

const occupancyData = occupancyBuckets.map((bucket) => ({
  time: bucket.local,
  occupancy: Number(bucket.avg) === 0 ? null : bucket.avg,
}));

const lastValidOccupancyTime = occupancyBuckets.reduce(
  (lastTime, bucket) =>
    Number(bucket.avg) > 0 ? bucket.local : lastTime,
  null
);

  // const demographicsData = (demographics?.buckets || []).map((bucket) => ({
  //   time: bucket.local,
  //   male: bucket.male,
  //   female: bucket.female,
  // }));
  //console.log("Demographics API buckets:", demographics?.buckets);
  const demographicsData = (demographics?.buckets || []).map((bucket) => ({
  time: bucket.local,
  male: Number(bucket.male) === 0 ? null : bucket.male,
  female: Number(bucket.female) === 0 ? null : bucket.female,
}));

  // Gender distribution
  const maleTotal = demographicsData.reduce(
    (total, bucket) => total + (Number(bucket.male) || 0),
    0
  );

  const femaleTotal = demographicsData.reduce(
    (total, bucket) => total + (Number(bucket.female) || 0),
    0
  );

  const totalGender = maleTotal + femaleTotal;

  const malePercentage = totalGender
    ? (maleTotal / totalGender) * 100
    : 0;

  const femalePercentage = totalGender
    ? (femaleTotal / totalGender) * 100
    : 0;

  return (
    <div className="dashboard-page">
      <div className="dashboard-toolbar">
        <div>
          <h2>Overview Dashboard</h2>
          <p>Monitor crowd activity and visitor analytics.</p>
        </div>

        <div className="date-range-controls">
          <label className="date-control">
            <span>From</span>
            <input
              type="date"
              value={effectiveStartDate}
              max={effectiveEndDate}
              onChange={(event) =>
                setDateRange(event.target.value, effectiveEndDate)
              }
            />
          </label>

          <label className="date-control">
            <span>To</span>
            <input
              type="date"
              value={effectiveEndDate}
              min={effectiveStartDate}
              max={today}
              onChange={(event) =>
                setDateRange(effectiveStartDate, event.target.value)
              }
            />
          </label>
        </div>
      </div>

      {/* KPI Cards */}
      <section className="kpi-grid">
        <div className="kpi-card kpi-card-primary">
          <div className="kpi-item">
            <p>Live Occupancy</p>
            <h3>
              {liveOccupancy === null
                ? "—"
                : liveOccupancy.toLocaleString()}
            </h3>
            <span>Updated in real time</span>
          </div>

          <div className="kpi-divider" />

          <div className="kpi-item">
            <p>Today's Footfall</p>
            <h3>
              {footfallLoading
                ? "..."
                : (footfall?.footfall ?? "—").toLocaleString()}
            </h3>
            <ComparisonIndicator
              value={footfallChange}
              loading={yesterdayFootfallLoading}
            />
          </div>
        </div>

        <div className="kpi-card kpi-card-secondary">
          <p>Average Dwell Time</p>
          <h3>
            {dwellLoading
              ? "..."
              : dwell?.avgDwellMinutes != null
                ? `${Number(dwell.avgDwellMinutes).toFixed(2)} min`
                : "—"}
          </h3>
          <ComparisonIndicator
            value={dwellChange}
            loading={yesterdayDwellLoading}
          />
        </div>
      </section>

      {/* Charts */}
      
      {/* Overall Occupancy */}
      <section className="chart-card occupancy-card">
        <div className="chart-card-heading">
          <h3>Overall Occupancy</h3>

          <div className="chart-heading-right">
            <span className="chart-legend-dot occupancy-dot" />
            <span className="chart-legend-label">Occupancy</span>
            <span className="live-badge">LIVE</span>
          </div>
        </div>

        {occupancyLoading ? (
          <p>Loading chart...</p>
        ) : occupancyData.length ? (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={occupancyData}>
              <defs>
                <linearGradient
                  id="occupancyFill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#159b83" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#159b83" stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" vertical={false} />

              <XAxis
                dataKey="time"
                tickFormatter={(value) => value.split(" ")[1]?.slice(0, 5)}
                tick={{ fontSize: 11 }}
                label={{
                  value: "Time",
                  position: "insideBottom",
                  offset: -5,
                }}
              />

              <YAxis
                tick={{ fontSize: 11 }}
                label={{
                  value: "Count",
                  angle: -90,
                  position: "insideLeft",
                }}
              />

              <Tooltip />
              <ReferenceLine
                x={lastValidOccupancyTime}
                stroke="#e05b5b"
                strokeDasharray="5 5"
                label={{
                  value: "Live",
                  position: "insideTopRight",
                  fill: "#e05b5b",
                  fontSize: 12,
                }}
              />

              <Area
                type="monotone"
                dataKey="occupancy"
                stroke="#80b4b0"
                strokeWidth={2}
                fill="url(#occupancyFill)"
                connectNulls={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <p>No occupancy data available.</p>
        )}
      </section>

      {/* Demographics */}
      <section className="demographics-section">
        <h3 className="demographics-section-title">Demographics</h3>

        <div className="demographics-grid">
          {/* Donut */}
          <div className="chart-card gender-card">
            <h3>Chart of Demographics</h3>

            {demographicsLoading ? (
              <p>Loading demographics...</p>
            ) : totalGender > 0 ? (
              <>
                <div className="gender-donut-wrapper">
                  <div
                    className="gender-donut"
                    style={{
                      "--male-share": `${malePercentage}%`,
                    }}
                  >
                    <div className="gender-donut-center">
                      <span>Gender Distribution</span>
                    </div>
                  </div>
                </div>

                <div className="gender-legend">
                  <div className="gender-legend-item">
                    <span className="gender-dot male-dot" />
                    <span>Male</span>
                    <small>{malePercentage.toFixed(1)}%</small>
                  </div>

                  <div className="gender-legend-item">
                    <span className="gender-dot female-dot" />
                    <span>Female</span>
                    <small>{femalePercentage.toFixed(1)}%</small>
                  </div>
                </div>
              </>
            ) : (
              <p>No demographic data available.</p>
            )}
          </div>

          {/* Male vs Female Timeline */}
          <div className="chart-card demographics-analysis-card">
            <div className="chart-card-heading">
              <h3>Demographics Analysis</h3>

              <div className="chart-heading-right">
                <span className="chart-legend-dot male-dot" />
                <span className="chart-legend-label">Male</span>

                <span className="chart-legend-dot female-dot" />
                <span className="chart-legend-label">Female</span>
              </div>
            </div>

            {demographicsLoading ? (
              <p>Loading chart...</p>
            ) : demographicsData.length ? (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={demographicsData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />

                  <XAxis
                    dataKey="time"
                    tickFormatter={(value) => value.split(" ")[1]?.slice(0, 5)}
                    tick={{ fontSize: 11 }}
                    label={{
                      value: "Time",
                      position: "insideBottom",
                      offset: -5,
                    }}
                  />

                  <YAxis
                    tick={{ fontSize: 11 }}
                    label={{
                      value: "Count",
                      angle: -90,
                      position: "insideLeft",
                    }}
                  />

                  <Tooltip />

                  <Line
                    type="monotone"
                    dataKey="male"
                    stroke="#80b4b0"
                    strokeWidth={2}
                    dot={false}
                    connectNulls={false}
                  />

                  <Line
                    type="monotone"
                    dataKey="female"
                    stroke="#a6d8d5"
                    strokeWidth={2}
                    dot={false}
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p>No demographic data available.</p>
            )}
          </div>
        </div>
      </section>


      {/* Recent Crowd Activity */}
      <section className="chart-card recent-activity">
        <h3>Recent Crowd Activity</h3>

        {recentAlerts.length ? (
          <div className="activity-list">
            {recentAlerts.map((alert) => (
              <div className="activity-item" key={alert.eventId}>
                <div>
                  <strong>{alert.personName || "Unknown visitor"}</strong>
                  <p>
                    {alert.direction} · {alert.zoneName || "Unknown zone"}
                  </p>
                </div>

                <div className="activity-meta">
                  <span className={`severity severity-${alert.severity}`}>
                    {alert.severity || "Unknown"}
                  </span>
                  <span>{new Date(alert.ts).toLocaleTimeString()}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>No recent crowd activity for this site.</p>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
