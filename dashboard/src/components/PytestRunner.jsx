
import { useCallback, useEffect, useState } from "react";
import {
  ExternalLink,
  FileText,
  LoaderCircle,
  RefreshCw,
  Calendar,
} from "lucide-react";

import {
  getPytestReportUrl,
  getPytestReports,
} from "../services/api";

export default function PytestRunner() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getPytestReports();
      setReports(data.reports || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Could not load test execution reports."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  return (
    <section className="premium-card space-y-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="section-eyebrow">
            TEST EXECUTION HISTORY
          </p>

          <h3 className="section-title mt-1">
            Test Execution Reports
          </h3>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            View your previously executed automated tests,
            results and detailed HTML reports.
          </p>
        </div>

        <button
          type="button"
          onClick={loadReports}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-indigo-600 hover:bg-indigo-50 disabled:opacity-50"
        >
          <RefreshCw
            size={14}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-500">
          <LoaderCircle size={16} className="animate-spin" />
          Loading reports...
        </div>
      ) : reports.length > 0 ? (
        <div className="space-y-3">
          {reports.map((report) => (
            <div
              key={report.name}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
                  <FileText size={20} />
                </div>

                <div className="min-w-0">
                  <h4 className="break-all text-xs font-bold text-slate-800">
                    {report.name}
                  </h4>

                  <p className="mt-1 flex items-center gap-1 text-[10px] text-slate-400">
                    <Calendar size={11} />
                    {report.created_at
                      ? new Date(report.created_at).toLocaleString()
                      : "Date unavailable"}
                  </p>

                  <p className="mt-1 text-[10px] text-slate-500">
                    Open the report to view executed test cases and results.
                  </p>
                </div>
              </div>

              <a
                href={getPytestReportUrl(report.url)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
              >
                View HTML Report
                <ExternalLink size={13} />
              </a>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
          <FileText
            size={28}
            className="mx-auto text-slate-300"
          />

          <p className="mt-3 text-sm font-bold text-slate-700">
            No test reports available
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Your generated HTML reports will appear here.
          </p>
        </div>
      )}
    </section>
  );
}
