import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  CalendarDays,
  CheckCircle2,
  Download,
  FileBarChart2,
  RefreshCw,
  Search,
  TrendingUp,
  XCircle,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getTestHistory, getReportUrl } from "../services/api";

const toDate = (value) => {
  if (!value) return null;
  const parsed = new Date(String(value).replace(" ", "T"));
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const formatDate = (value) => {
  const date = toDate(value);
  return date
    ? date.toLocaleString(undefined, {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Date unavailable";
};

const escapeCsv = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

export default function Reports() {
  const [executions, setExecutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("7");
  const [query, setQuery] = useState("");

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getTestHistory();
      setExecutions(Array.isArray(data.executions) ? data.executions : []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          err.message ||
          "Could not load analytics from the TestPilot AI backend."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const filteredExecutions = useMemo(() => {
    const now = new Date();
    const cutoff = period === "all" ? null : new Date(now);
    if (cutoff) cutoff.setDate(cutoff.getDate() - Number(period));

    return executions.filter((item) => {
      const date = toDate(item.executed_at);
      const withinPeriod = !cutoff || (date && date >= cutoff);
      const searchable = `${item.id} ${item.url || ""} ${item.title || ""} ${item.test_status || ""}`.toLowerCase();
      return withinPeriod && searchable.includes(query.toLowerCase());
    });
  }, [executions, period, query]);

  const summary = useMemo(() => {
    const passed = filteredExecutions.filter((item) => item.test_status === "Passed").length;
    const failed = filteredExecutions.filter((item) => item.test_status === "Failed").length;
    const total = filteredExecutions.length;
    return {
      total,
      passed,
      failed,
      passRate: total ? (passed / total) * 100 : 0,
    };
  }, [filteredExecutions]);

  const chartData = useMemo(() => {
    const days = period === "all" ? 30 : Number(period);
    const count = Math.max(days, 7);
    const today = new Date();
    const buckets = [];

    for (let offset = count - 1; offset >= 0; offset -= 1) {
      const date = new Date(today);
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - offset);
      buckets.push({
        key: `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`,
        day: date.toLocaleDateString(undefined, { day: "2-digit", month: "short" }),
        passed: 0,
        failed: 0,
      });
    }

    filteredExecutions.forEach((item) => {
      const date = toDate(item.executed_at);
      if (!date) return;
      const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      const bucket = buckets.find((entry) => entry.key === key);
      if (!bucket) return;
      if (item.test_status === "Passed") bucket.passed += 1;
      if (item.test_status === "Failed") bucket.failed += 1;
    });

    return buckets;
  }, [filteredExecutions, period]);

  const downloadCsv = () => {
    const header = ["Execution ID", "Website URL", "Title", "Test Status", "Message", "Executed At", "Screenshot Path"];
    const rows = filteredExecutions.map((item) => [
      item.id,
      item.url,
      item.title,
      item.test_status,
      item.message,
      item.executed_at,
      item.screenshot_path,
    ]);
    const csv = [header, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\n");
    const blobUrl = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const anchor = document.createElement("a");
    anchor.href = blobUrl;
    anchor.download = "testpilot-ai-execution-analytics.csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(blobUrl);
  };

  const metricCards = [
    { label: "Total executions", value: summary.total, icon: Activity, tone: "text-indigo-600 bg-indigo-50" },
    { label: "Passed executions", value: summary.passed, icon: CheckCircle2, tone: "text-violet-600 bg-violet-50" },
    { label: "Failed executions", value: summary.failed, icon: XCircle, tone: "text-amber-600 bg-amber-50" },
    { label: "Pass rate", value: `${summary.passRate.toFixed(1)}%`, icon: TrendingUp, tone: "text-cyan-700 bg-cyan-50" },
  ];

  return (
    <div className="animate-in space-y-6">
      <section className="relative overflow-hidden rounded-[20px] bg-gradient-to-r from-[#263078] via-[#4d46b2] to-[#7867dc] p-6 text-white sm:p-7">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-3 flex items-center gap-2 text-[10px] font-bold tracking-widest text-indigo-100">
            <FileBarChart2 size={14} /> LIVE TEST ANALYTICS
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Understand every test run.
          </h2>
          <p className="mt-3 text-xs leading-6 text-indigo-100/80">
            Explore real Playwright execution results stored in your SQLite database.
            Metrics update when saved execution history is refreshed.
          </p>
        </div>
        <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border border-white/15 shadow-[0_0_0_25px_#ffffff08,0_0_0_55px_#ffffff05]" />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <CalendarDays size={15} /> Reporting period
          <select
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 outline-none focus:border-indigo-300"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="all">All time</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadHistory}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
          <button
            type="button"
            onClick={downloadCsv}
            disabled={filteredExecutions.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
          Analytics could not be loaded: {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="premium-card p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500">{item.label}</p>
                <span className={`rounded-xl p-2.5 ${item.tone}`}><Icon size={17} /></span>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
                {loading ? "—" : item.value}
              </p>
            </div>
          );
        })}
      </div>

      <section className="premium-card p-5 sm:p-6">
        <div className="mb-5">
          <p className="section-eyebrow">EXECUTION TREND</p>
          <h3 className="section-title mt-1">Daily test activity</h3>
          <p className="mt-1 text-[11px] text-slate-400">
            Number of passed and failed executions recorded each day.
          </p>
        </div>
        <div className="h-[270px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={6} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
              <CartesianGrid stroke="#eef0f5" strokeDasharray="3 5" vertical={false} />
              <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "#94a3b8" }} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "#94a3b8" }} />
              <Tooltip contentStyle={{ border: "1px solid #e9eaf2", borderRadius: 12, fontSize: 11 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="passed" name="Passed" fill="#6658e8" radius={[5, 5, 0, 0]} />
              <Bar dataKey="failed" name="Failed" fill="#e8a23a" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        {!loading && summary.total === 0 && (
          <p className="mt-2 text-center text-xs text-slate-400">
            No executions found for this reporting period.
          </p>
        )}
      </section>

      <section className="premium-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <p className="section-eyebrow">SAVED RESULTS</p>
            <h3 className="section-title mt-1">Execution details</h3>
            <p className="mt-1 text-[11px] text-slate-400">{filteredExecutions.length} real saved executions</p>
          </div>
          <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
            <Search size={14} className="text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search URL or title..."
              className="w-36 text-xs outline-none"
            />
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>EXECUTION</th>
                <th>WEBSITE</th>
                <th>EXECUTED AT</th>
                <th>STATUS</th>
                <th>AI REPORT</th>
                <th>HTML REPORT</th>
              </tr>
            </thead>
            <tbody>
              {filteredExecutions.map((item) => (
                <tr key={item.id}>
                  <td><span className="font-bold text-slate-700">Run #{item.id}</span></td>
                  <td>
                    <div className="max-w-[260px]">
                      <p className="truncate font-semibold text-slate-700" title={item.url}>{item.title || item.url || "Untitled website"}</p>
                      <p className="max-w-[260px] truncate text-[10px] text-slate-400" title={item.url}>{item.url}</p>
                    </div>
                  </td>
                  <td>{formatDate(item.executed_at)}</td>
                  <td>
                    <span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${item.test_status === "Passed" ? "bg-indigo-50 text-indigo-700" : "bg-amber-50 text-amber-700"}`}>
                      {item.test_status || "Unknown"}
                    </span>
                  </td>
                  <td>
                    {item.ai_analysis ? (
                      <button
                        type="button"
                        onClick={() => {
                          window.dispatchEvent(
                            new CustomEvent("testpilot:view-ai-analysis", {
                              detail: { executionId: item.id },
                            })
                          );
                        }}
                        className="inline-flex items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-[10px] font-bold text-indigo-700 transition hover:bg-indigo-100"
                      >
                        View
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-400">Not available</span>
                    )}
                  </td>
                  <td>
                    {item.report_url ? (
                      <a
                        href={getReportUrl(item.report_url)}
                        target="_blank"
                        rel="noreferrer"
                        download
                        className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-[10px] font-bold text-indigo-700 transition hover:bg-indigo-100"
                        aria-label={`Download HTML report for execution ${item.id}`}
                      >
                        <Download size={12} />
                        Download
                      </a>
                    ) : (
                      <span className="text-[10px] text-slate-400">Not available</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!loading && filteredExecutions.length === 0 && (
          <div className="p-10 text-center text-xs text-slate-400">
            No saved executions match this period or search.
          </div>
        )}
        {loading && (
          <div className="p-8 text-center text-xs text-slate-500">Loading live execution analytics...</div>
        )}
      </section>
      <p className="text-center text-[10px] text-slate-400">
        Analytics are calculated from the execution history API and are not sample data.
      </p>
    </div>
  );
}
