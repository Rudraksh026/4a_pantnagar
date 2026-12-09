"use client";

import { useEffect, useState } from "react";
import { PageHeader, Card, StatCard, Tile } from "../../components/dashboard/Card";
import { Users, Award, Calendar, Image, Film, Newspaper, TrendingUp, ChevronDown, ChevronUp } from "lucide-react";
import "../../components/dashboard/shell.css";

export default function StatisticsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const [expandedSections, setExpandedSections] = useState({
    alumni: true,
    events: true,
    content: true,
    growth: true,
  });

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/admin/statistics", { credentials: "include" });
      const data = await res.json();
      if (res.ok) {
        setStats(data.stats);
      } else {
        setError(data.error || "Failed to load statistics");
      }
    } catch (err) {
      setError("Failed to load statistics");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
    if (num >= 1000) return (num / 1000).toFixed(1) + "K";
    return num.toString();
  };

  const renderBarChart = (data, labelKey = "label", valueKey = "count", maxBars = 10) => {
    if (!data || data.length === 0) return <div className="empty-chart">No data available</div>;
    const sorted = [...data].sort((a, b) => b[valueKey] - a[valueKey]).slice(0, maxBars);
    const maxValue = sorted[0][valueKey];

    return (
      <div className="bar-chart">
        {sorted.map((item, index) => (
          <div key={index} className="bar-row">
            <div className="bar-label">{item[labelKey] || "Unknown"}</div>
            <div className="bar-container">
              <div
                className="bar"
                style={{ width: maxValue > 0 ? `${(item[valueKey] / maxValue) * 100}%` : "0%" }}
              >
                <span className="bar-value">{formatNumber(item[valueKey])}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderPieChart = (data, labelKey = "label", valueKey = "count", total) => {
    if (!data || data.length === 0) return <div className="empty-chart">No data available</div>;
    const sorted = [...data].sort((a, b) => b[valueKey] - a[valueKey]);
    const colors = [
      "var(--shell-primary)",
      "var(--shell-success)",
      "var(--shell-warning)",
      "var(--shell-info)",
      "var(--shell-danger)",
      "#8b5cf6",
      "#ec4899",
      "#14b8a6",
    ];

    return (
      <div className="pie-chart-container">
        <svg className="pie-chart" viewBox="0 0 200 200" role="img" aria-label="Pie chart">
          <circle cx="100" cy="100" r="80" fill="var(--shell-border)" />
          {sorted.map((item, index) => {
            const percentage = total > 0 ? (item[valueKey] / total) * 100 : 0;
            const angle = (percentage / 100) * 360;
            const startAngle = sorted.slice(0, index).reduce((sum, d) => sum + (total > 0 ? (d[valueKey] / total) * 360 : 0), 0);
            const endAngle = startAngle + angle;
            const startRad = (startAngle - 90) * (Math.PI / 180);
            const endRad = (endAngle - 90) * (Math.PI / 180);
            const largeArc = angle > 180 ? 1 : 0;
            const x1 = 100 + 80 * Math.cos(startRad);
            const y1 = 100 + 80 * Math.sin(startRad);
            const x2 = 100 + 80 * Math.cos(endRad);
            const y2 = 100 + 80 * Math.sin(endRad);
            return (
              <path
                key={index}
                d={`M 100 100 L ${x1} ${y1} A 80 80 0 ${largeArc} 1 ${x2} ${y2} Z`}
                fill={colors[index % colors.length]}
              />
            );
          })}
        </svg>
        <div className="pie-legend">
          {sorted.slice(0, 8).map((item, index) => (
            <div key={index} className="legend-item">
              <span className="legend-color" style={{ backgroundColor: colors[index % colors.length] }} />
              <span className="legend-label">{item[labelKey] || "Unknown"}</span>
              <span className="legend-value">{formatNumber(item[valueKey])} ({(total > 0 ? (item[valueKey] / total) * 100 : 0).toFixed(1)}%)</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderStatCard = (title, value, icon, description, trend) => (
    <StatCard title={title} value={formatNumber(value)} icon={icon} description={description} trend={trend} />
  );

  if (loading) {
    return (
      <div className="shell-container">
        <PageHeader title="Statistics" subtitle="Platform analytics overview" />
        <div className="stats-grid">
          <Card><div className="skeleton" style={{ height: "140px" }} /></Card>
          <Card><div className="skeleton" style={{ height: "140px" }} /></Card>
          <Card><div className="skeleton" style={{ height: "140px" }} /></Card>
          <Card><div className="skeleton" style={{ height: "140px" }} /></Card>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="shell-container">
        <PageHeader title="Statistics" subtitle="Platform analytics overview" />
        <div className="shell-statusbanner rejected">{error}</div>
      </div>
    );
  }

  return (
    <div className="shell-container">
      <PageHeader title="Statistics" subtitle="Platform analytics overview" />

      {/* Key Metrics Row */}
      <div className="stats-grid">
        {renderStatCard(
          "Total Alumni",
          stats?.alumni?.total || 0,
          <Users width="24" height="24" strokeWidth={1.5} />,
          `${stats?.alumni?.approved || 0} approved, ${stats?.alumni?.pending || 0} pending`
        )}
        {renderStatCard(
          "Life Members",
          stats?.alumni?.lifeMembers || 0,
          <Award width="24" height="24" strokeWidth={1.5} />,
          `${stats?.alumni?.lifeRequested || 0} requests pending`
        )}
        {renderStatCard(
          "Events",
          stats?.events?.total || 0,
          <Calendar width="24" height="24" strokeWidth={1.5} />,
          `${stats?.events?.upcoming || 0} upcoming, ${stats?.events?.past || 0} past`
        )}
        {renderStatCard(
          "Content Items",
          (stats?.content?.albums || 0) + (stats?.content?.videos || 0) + (stats?.content?.news || 0),
          <TrendingUp width="24" height="24" strokeWidth={1.5} />,
          `${stats?.content?.albums || 0} albums, ${stats?.content?.videos || 0} videos, ${stats?.content?.news || 0} news`
        )}
      </div>

      {/* Detailed Sections */}
      <div className="stats-sections">
        {/* Alumni Distribution */}
        <Card className="section-card">
          <div className="section-header" onClick={() => toggleSection("alumni")}>
            <h2 className="section-title">Alumni Distribution</h2>
            <ChevronDown className={`section-icon ${expandedSections.alumni ? "rotated" : ""}`} width="20" height="20" strokeWidth={2} />
          </div>
          {expandedSections.alumni && (
            <div className="section-content">
              <div className="chart-row">
                <div className="chart-card">
                  <h3>By Branch</h3>
                  {renderBarChart(stats?.alumni?.byBranch, "branch", "count")}
                </div>
                <div className="chart-card">
                  <h3>By Batch (Top 10)</h3>
                  {renderBarChart(stats?.alumni?.byBatch, "batch", "count")}
                </div>
              </div>
              <div className="chart-row">
                <div className="chart-card">
                  <h3>By Membership Type</h3>
                  {renderPieChart(
                    stats?.alumni?.byMembershipType,
                    "type",
                    "count",
                    stats?.alumni?.total
                  )}
                </div>
                <div className="chart-card">
                  <h3>By Status</h3>
                  {renderPieChart(
                    stats?.alumni?.byStatus,
                    "status",
                    "count",
                    stats?.alumni?.total
                  )}
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Events Analytics */}
        <Card className="section-card">
          <div className="section-header" onClick={() => toggleSection("events")}>
            <h2 className="section-title">Events Analytics</h2>
            <ChevronDown className={`section-icon ${expandedSections.events ? "rotated" : ""}`} width="20" height="20" strokeWidth={2} />
          </div>
          {expandedSections.events && (
            <div className="section-content">
              <div className="chart-row">
                <div className="chart-card">
                  <h3>Events by Month (Last 12)</h3>
                  {renderBarChart(stats?.events?.byMonth, "month", "count")}
                </div>
                <div className="chart-card">
                  <h3>Events by Type</h3>
                  {renderPieChart(
                    stats?.events?.byType,
                    "type",
                    "count",
                    stats?.events?.total
                  )}
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Content Analytics */}
        <Card className="section-card">
          <div className="section-header" onClick={() => toggleSection("content")}>
            <h2 className="section-title">Content Analytics</h2>
            <ChevronDown className={`section-icon ${expandedSections.content ? "rotated" : ""}`} width="20" height="20" strokeWidth={2} />
          </div>
          {expandedSections.content && (
            <div className="section-content">
              <div className="chart-row">
                <div className="chart-card">
                  <h3>Albums by Month (Last 12)</h3>
                  {renderBarChart(stats?.content?.albumsByMonth, "month", "count")}
                </div>
                <div className="chart-card">
                  <h3>Videos by Month (Last 12)</h3>
                  {renderBarChart(stats?.content?.videosByMonth, "month", "count")}
                </div>
              </div>
              <div className="chart-row">
                <div className="chart-card">
                  <h3>News by Month (Last 12)</h3>
                  {renderBarChart(stats?.content?.newsByMonth, "month", "count")}
                </div>
                <div className="chart-card">
                  <h3>Content Types Distribution</h3>
                  {renderPieChart(
                    [
                      { label: "Albums", count: stats?.content?.albums || 0 },
                      { label: "Videos", count: stats?.content?.videos || 0 },
                      { label: "News", count: stats?.content?.news || 0 },
                    ],
                    "label",
                    "count",
                    (stats?.content?.albums || 0) + (stats?.content?.videos || 0) + (stats?.content?.news || 0)
                  )}
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Growth Trends */}
        <Card className="section-card">
          <div className="section-header" onClick={() => toggleSection("growth")}>
            <h2 className="section-title">Growth Trends (Last 12 Months)</h2>
            <ChevronDown className={`section-icon ${expandedSections.growth ? "rotated" : ""}`} width="20" height="20" strokeWidth={2} />
          </div>
          {expandedSections.growth && (
            <div className="section-content">
              <div className="chart-row">
                <div className="chart-card full-width">
                  <h3>Alumni Registrations Over Time</h3>
                  {renderBarChart(stats?.growth?.alumniByMonth, "month", "count")}
                </div>
              </div>
              <div className="chart-row">
                <div className="chart-card">
                  <h3>Life Member Growth</h3>
                  {renderBarChart(stats?.growth?.lifeMembersByMonth, "month", "count")}
                </div>
                <div className="chart-card">
                  <h3>Events Created Over Time</h3>
                  {renderBarChart(stats?.growth?.eventsByMonth, "month", "count")}
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      <style jsx>{`
        .shell-container {
          max-width: var(--shell-max);
          margin: 0 auto;
          padding: 24px;
        }
        .skeleton {
          background: linear-gradient(90deg, var(--shell-muted) 25%, var(--shell-border) 50%, var(--shell-muted) 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 4px;
        }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 16px;
          margin-bottom: 24px;
        }
        .stats-sections {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .section-card {
          overflow: hidden;
        }
        .section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 20px;
          cursor: pointer;
          border-bottom: 1px solid var(--shell-border);
          transition: background 0.15s ease;
        }
        .section-header:hover {
          background: var(--shell-bg);
        }
        .section-title {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
          color: var(--shell-ink);
        }
        .section-icon {
          color: var(--shell-muted);
          transition: transform 0.2s ease;
          flex-shrink: 0;
        }
        .section-icon.rotated {
          transform: rotate(180deg);
        }
        .section-content {
          padding: 20px;
          animation: slideDown 0.2s ease;
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .chart-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
          gap: 20px;
        }
        .chart-card {
          min-width: 0;
        }
        .chart-card.full-width {
          grid-column: 1 / -1;
        }
        .chart-card h3 {
          margin: 0 0 16px;
          font-size: 14px;
          font-weight: 600;
          color: var(--shell-ink);
        }
        .bar-chart {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .bar-row {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .bar-label {
          width: 140px;
          font-size: 13px;
          color: var(--shell-ink);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          flex-shrink: 0;
        }
        .bar-container {
          flex: 1;
          height: 28px;
          background: var(--shell-bg);
          border-radius: 14px;
          overflow: hidden;
          position: relative;
        }
        .bar {
          height: 100%;
          background: var(--shell-primary);
          border-radius: 14px;
          display: flex;
          align-items: center;
          padding-right: 12px;
          justify-content: flex-end;
          transition: width 0.5s ease;
          min-width: 0;
        }
        .bar-value {
          font-size: 11px;
          font-weight: 600;
          color: white;
          white-space: nowrap;
        }
        .pie-chart-container {
          display: flex;
          align-items: center;
          gap: 24px;
        }
        .pie-chart {
          width: 160px;
          height: 160px;
          flex-shrink: 0;
        }
        .pie-legend {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .legend-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
        }
        .legend-color {
          width: 12px;
          height: 12px;
          border-radius: 3px;
          flex-shrink: 0;
        }
        .legend-label {
          flex: 1;
          color: var(--shell-ink);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .legend-value {
          color: var(--shell-muted);
          font-weight: 500;
        }
        .empty-chart {
          padding: 40px;
          text-align: center;
          color: var(--shell-muted);
          font-size: 14px;
        }

        @media (max-width: 900px) {
          .chart-row {
            grid-template-columns: 1fr;
          }
          .pie-chart-container {
            flex-direction: column;
            align-items: center;
          }
          .bar-label {
            width: 100px;
          }
        }
        @media (max-width: 600px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }
          .bar-label {
            width: 80px;
            font-size: 12px;
          }
        }
      `}</style>
    </div>
  );
}