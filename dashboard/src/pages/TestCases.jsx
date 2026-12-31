
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Search,
  Plus,
  Globe2,
  Play,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  ExternalLink,
  RefreshCw,
  BrainCircuit,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Sparkles,
  ListChecks,
  ShieldCheck,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  getTestHistory,
  inspectWebsite,
  runGeneratedTests,
  analyzeTestExecution,
  getReportUrl,
} from "../services/api";

const pill = (status) =>
  status === "Passed"
    ? "bg-emerald-50 text-emerald-700"
    : "bg-amber-50 text-amber-700";

const formatDate = (value) => {
  if (!value) return "—";
  return value.replace("T", " ");
};

const API_BASE_URL = "http://127.0.0.1:8000";

function FailureScreenshot({ path }) {
  const [imageError, setImageError] = useState(false);

  if (!path) {
    return (
      <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-center gap-2 text-sm font-bold text-amber-800">
          <BrainCircuit size={17} />
          Screenshot unavailable
        </div>
        <p className="mt-2 text-xs leading-5 text-amber-700">
          The browser page did not finish rendering, so TestPilot AI skipped
          the screenshot instead of saving a blank image. Check the failure
          message and run the test again if needed.
        </p>
      </div>
    );
  }

  const imageUrl = `${API_BASE_URL}/${String(path).replace(/^\/+/, "")}`;

  return (
    <div className="mt-4 w-full min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center gap-2">
        <BrainCircuit size={17} className="text-indigo-600" />
        <h4 className="text-sm font-extrabold text-slate-800">
          Failure Screenshot
        </h4>
      </div>

      {imageError ? (
        <p className="text-xs text-amber-700">
          Screenshot could not be loaded. Check that the image exists and the backend is running.
        </p>
      ) : (
        <a href={imageUrl} target="_blank" rel="noreferrer">
          <img
            src={imageUrl}
            alt="Playwright failure screenshot"
            onError={() => setImageError(true)}
            className="max-h-[480px] w-full rounded-lg border border-slate-200 bg-slate-50 object-contain"
          />
        </a>
      )}

      <p className="mt-2 break-all text-[10px] text-slate-400">
        {path} · Click the image to open it in a new tab.
      </p>
    </div>
  );
}

function CodeBlockView({ children, code }) {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="my-4 w-full min-w-0 max-w-full overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
      <div className="flex items-center justify-between border-b border-slate-700 px-4 py-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Code
        </span>

        <button
          type="button"
          onClick={copyCode}
          className="inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-300 hover:text-white"
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? "Copied" : "Copy code"}
        </button>
      </div>

      <pre className="max-w-full overflow-x-auto whitespace-pre p-4 text-xs leading-6">
        {children}
      </pre>
    </div>
  );
}

function AIReport({ content }) {
  const [copied, setCopied] = useState(false);

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="w-full min-w-0 max-w-full overflow-hidden">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <BrainCircuit size={18} className="shrink-0 text-indigo-600" />
          <h4 className="text-sm font-extrabold text-slate-800">
            AI-generated failure report
          </h4>
        </div>

        <button
          type="button"
          onClick={copyReport}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-[11px] font-bold text-indigo-700 transition hover:bg-indigo-50"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? "Copied!" : "Copy full report"}
        </button>
      </div>

      <div className="ai-report-content w-full min-w-0 max-w-full space-y-4 break-words text-sm leading-7 text-slate-700 [overflow-wrap:anywhere]">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ children }) => (
              <h1 className="mb-3 mt-5 break-words text-xl font-extrabold text-slate-900">
                {children}
              </h1>
            ),

            h2: ({ children }) => (
              <h2 className="mb-3 mt-6 break-words border-b border-slate-200 pb-2 text-base font-extrabold text-indigo-800">
                {children}
              </h2>
            ),

            h3: ({ children }) => (
              <h3 className="mb-2 mt-4 break-words text-sm font-extrabold text-slate-800">
                {children}
              </h3>
            ),

            p: ({ children }) => (
              <p className="my-3 break-words text-sm leading-7 text-slate-700">
                {children}
              </p>
            ),

            ul: ({ children }) => (
              <ul className="my-3 list-disc space-y-2 pl-6 text-sm leading-7">
                {children}
              </ul>
            ),

            ol: ({ children }) => (
              <ol className="my-3 list-decimal space-y-2 pl-6 text-sm leading-7">
                {children}
              </ol>
            ),

            li: ({ children }) => (
              <li className="break-words pl-1">{children}</li>
            ),

            strong: ({ children }) => (
              <strong className="break-words font-bold text-slate-900">
                {children}
              </strong>
            ),

            blockquote: ({ children }) => (
              <blockquote className="my-4 rounded-r-lg border-l-4 border-indigo-400 bg-indigo-50 px-4 py-3 text-sm text-slate-700">
                {children}
              </blockquote>
            ),

            table: ({ children }) => (
              <div className="my-4 w-full min-w-0 max-w-full overflow-hidden rounded-xl border border-slate-200 bg-white">
                <table className="w-full min-w-0 table-fixed border-collapse text-left text-xs">
                  {children}
                </table>
              </div>
            ),

            thead: ({ children }) => (
              <thead className="bg-slate-100 text-slate-700">
                {children}
              </thead>
            ),

            th: ({ children }) => (
              <th className="whitespace-normal break-words border-b border-slate-200 px-2 py-3 text-left align-top font-extrabold leading-4 [overflow-wrap:anywhere] sm:px-3">
                {children}
              </th>
            ),

            td: ({ children }) => (
              <td className="min-w-0 whitespace-normal break-words border-b border-slate-100 px-2 py-3 align-top leading-5 text-slate-600 [overflow-wrap:anywhere] sm:px-3">
                {children}
              </td>
            ),

            hr: () => <hr className="my-5 border-slate-200" />,

            code: ({ children, className }) => {
              const isBlock = Boolean(className);

              return isBlock ? (
                <code className="font-mono text-[12px] leading-6 text-slate-100">
                  {children}
                </code>
              ) : (
                <code className="break-all whitespace-normal rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-[12px] text-indigo-700">
                  {children}
                </code>
              );
            },

            pre: ({ children }) => {
              const codeText = String(children?.props?.children ?? "");

              return (
                <CodeBlockView code={codeText}>
                  {children}
                </CodeBlockView>
              );
            },
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  );
}

export default function TestCases() {
  const [tests, setTests] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [expandedAnalysis, setExpandedAnalysis] = useState(null);
  const [analyzingExecutionId, setAnalyzingExecutionId] = useState(null);
  const [analysisErrors, setAnalysisErrors] = useState({});

  // Dynamic website test generation state
  const [inspectionUrl, setInspectionUrl] = useState("");
  const [requirements, setRequirements] = useState("");
  const [inspectionLoading, setInspectionLoading] = useState(false);
  const [inspectionError, setInspectionError] = useState("");
  const [inspection, setInspection] = useState(null);
  const [selectedGeneratedTests, setSelectedGeneratedTests] = useState([]);
  const [generatedRunLoading, setGeneratedRunLoading] = useState(false);
  const [generatedRunError, setGeneratedRunError] = useState("");
  const [generatedRunResult, setGeneratedRunResult] = useState(null);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError("");

    try {
      const data = await getTestHistory();
      setTests(Array.isArray(data.executions) ? data.executions : []);
    } catch (err) {
      setHistoryError(
        err.response?.data?.detail ||
          err.message ||
          "Could not load test history from the backend."
      );
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const filtered = useMemo(() => {
    return tests.filter((test) => {
      const statusMatches =
        filter === "All" || test.test_status === filter;

      const searchText =
        `${test.id} ${test.url} ${test.title || ""}`.toLowerCase();

      return statusMatches && searchText.includes(search.toLowerCase());
    });
  }, [tests, filter, search]);

  const passed = tests.filter(
    (test) => test.test_status === "Passed"
  ).length;

  const failed = tests.filter(
    (test) => test.test_status === "Failed"
  ).length;

  const normalizeWebsiteUrl = (value) => {
    const trimmed = value.trim();
    if (!trimmed) throw new Error("Please enter a website URL.");
    const parsed = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      throw new Error("Only HTTP and HTTPS website URLs are supported.");
    }
    return parsed.href;
  };

  const handleInspectWebsite = async () => {
    setInspectionError("");
    setGeneratedRunError("");
    setGeneratedRunResult(null);
    setInspection(null);
    setSelectedGeneratedTests([]);

    let normalizedUrl;
    try {
      normalizedUrl = normalizeWebsiteUrl(inspectionUrl);
    } catch (err) {
      setInspectionError(err.message || "Please enter a valid website URL.");
      return;
    }

    setInspectionUrl(normalizedUrl);
    setInspectionLoading(true);
    try {
      const data = await inspectWebsite(normalizedUrl, requirements.trim());
      const discovered = Array.isArray(data.tests) ? data.tests : [];
      setInspection(data);
      setSelectedGeneratedTests(discovered.filter((item) => item.type !== "manual_review").map((item) => item.id));
      if (!discovered.length) {
        setInspectionError("The website was inspected, but no executable checks were generated.");
      }
    } catch (err) {
      setInspectionError(
        err.response?.data?.detail ||
          err.message ||
          "Website inspection failed. Check that the backend is running."
      );
    } finally {
      setInspectionLoading(false);
    }
  };

  const toggleGeneratedTest = (testId) => {
    setSelectedGeneratedTests((current) =>
      current.includes(testId)
        ? current.filter((id) => id !== testId)
        : [...current, testId]
    );
  };

  const handleRunGeneratedTests = async () => {
    if (!inspection?.url) {
      setGeneratedRunError("Inspect a website and generate a test plan first.");
      return;
    }
    if (!selectedGeneratedTests.length) {
      setGeneratedRunError("Select at least one generated test to run.");
      return;
    }

    setGeneratedRunLoading(true);
    setGeneratedRunError("");
    setGeneratedRunResult(null);
    try {
      const data = await runGeneratedTests(
        inspection.url,
        selectedGeneratedTests,
        inspection.website?.apiLinks || []
      );
      setGeneratedRunResult(data);
      await loadHistory();
    } catch (err) {
      setGeneratedRunError(
        err.response?.data?.detail ||
          err.message ||
          "Generated tests could not be executed."
      );
    } finally {
      setGeneratedRunLoading(false);
    }
  };

  const toggleAnalysis = async (test) => {
    const id = test.id;

    if (expandedAnalysis === id) {
      setExpandedAnalysis(null);
      return;
    }

    setExpandedAnalysis(id);
    setAnalysisErrors((current) => ({ ...current, [id]: "" }));

    // Analyze on first click; subsequent clicks reuse the saved report.
    if (test.ai_analysis) return;

    setAnalyzingExecutionId(id);
    try {
      const response = await analyzeTestExecution(id);
      setTests((current) =>
        current.map((item) =>
          item.id === id ? { ...item, ai_analysis: response.analysis } : item
        )
      );
    } catch (err) {
      setAnalysisErrors((current) => ({
        ...current,
        [id]: err.response?.data?.detail || err.message || "AI analysis could not be generated.",
      }));
    } finally {
      setAnalyzingExecutionId(null);
    }
  };

  return (
    <div className="animate-in w-full min-w-0 space-y-6">
      <section className="relative isolate w-full min-w-0 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-950 via-indigo-800 to-violet-600 px-6 py-7 text-white shadow-lg shadow-indigo-100 sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border border-white/10 bg-white/[0.04]" />
        <div className="pointer-events-none absolute -right-2 -top-12 h-48 w-48 rounded-full border border-white/10" />
        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-indigo-50">
            <Sparkles size={13} />
            Test automation workspace
          </span>
          <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
            Test smarter. Find failures faster.
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-6 text-indigo-100 sm:text-sm">
            Generate browser checks, review execution history, and use AI-powered
            failure analysis to move from test results to reliable fixes.
          </p>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="premium-card p-5">
          <p className="text-xs font-semibold text-slate-400">
            Saved executions
          </p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {tests.length}
          </p>
          <p className="mt-1 text-[10px] text-slate-400">
            Stored in SQLite
          </p>
        </div>

        <div className="premium-card p-5">
          <p className="text-xs font-semibold text-slate-400">
            Passed executions
          </p>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600">
            {passed}
          </p>
          <p className="mt-1 text-[10px] text-slate-400">
            Real saved results
          </p>
        </div>

        <div className="premium-card p-5">
          <p className="text-xs font-semibold text-slate-400">
            Failed executions
          </p>
          <p className="mt-2 text-2xl font-extrabold text-amber-600">
            {failed}
          </p>
          <p className="mt-1 text-[10px] text-slate-400">
            Real saved results
          </p>
        </div>
      </div>

      <section className="premium-card min-w-0 p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="section-eyebrow">INTELLIGENT TEST GENERATION</p>
            <h3 className="mt-1 flex items-center gap-2 text-base font-extrabold text-slate-800">
              <Sparkles size={18} className="text-indigo-600" />
              Discover tests for any website
            </h3>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
              Enter a website and TestPilot AI will inspect its visible structure,
              identify relevant checks, and build a test plan you can review before execution.
            </p>
          </div>
          <span className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-[10px] font-bold text-indigo-700">
            <ShieldCheck size={12} className="mr-1 inline" /> Read-only inspection
          </span>
        </div>

        <div className="space-y-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-600">Website URL</span>
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">
              <Globe2 size={17} className="shrink-0 text-indigo-500" />
              <input
                type="url"
                value={inspectionUrl}
                onChange={(event) => setInspectionUrl(event.target.value)}
                onKeyDown={(event) => { if (event.key === "Enter" && !inspectionLoading) handleInspectWebsite(); }}
                placeholder="https://your-website.com"
                disabled={inspectionLoading || generatedRunLoading}
                className="w-full min-w-0 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-600">What would you like to test? <span className="font-normal text-slate-400">(optional)</span></span>
            <textarea
              value={requirements}
              onChange={(event) => setRequirements(event.target.value)}
              rows={3}
              placeholder="Example: Check whether the homepage loads, navigation links work, and the contact form is present."
              disabled={inspectionLoading || generatedRunLoading}
              className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
            />
          </label>

          <button
            type="button"
            onClick={handleInspectWebsite}
            disabled={inspectionLoading || generatedRunLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {inspectionLoading ? <><LoaderCircle size={16} className="animate-spin" /> Inspecting website...</> : <><Sparkles size={16} /> Inspect &amp; Generate Test Plan</>}
          </button>
        </div>

        {inspectionError && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">{inspectionError}</div>
        )}

        {inspection && (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Inspection complete</p>
                  <p className="mt-1 break-all text-sm font-extrabold text-slate-800">{inspection.website?.title || inspection.website?.heading || inspection.url}</p>
                  <p className="mt-1 break-all text-[11px] text-slate-500">{inspection.url}</p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-700">Website inspected</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  ["Forms", inspection.website?.forms?.length ?? 0],
                  ["Buttons", inspection.website?.buttons?.length ?? 0],
                  ["Links", inspection.website?.links?.length ?? 0],
                  ["Generated checks", (inspection.tests || []).length],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg bg-white p-3">
                    <p className="text-[10px] font-semibold text-slate-400">{label}</p>
                    <p className="mt-1 text-xl font-extrabold text-slate-800">{value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-indigo-100 bg-white p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ListChecks size={17} className="text-indigo-600" />
                  <h4 className="text-sm font-extrabold text-slate-800">Generated test plan</h4>
                </div>
                <span className="text-[10px] font-semibold text-slate-500">{selectedGeneratedTests.length} of {(inspection.tests || []).length} selected</span>
              </div>
              <div className="space-y-2">
                {(inspection.tests || []).map((test) => (
                  <div key={test.id} className="flex items-start gap-3 rounded-lg border border-slate-100 p-3">
                    {test.type === "manual_review" ? (
                      <span className="mt-0.5 rounded bg-amber-50 px-2 py-1 text-[9px] font-bold text-amber-700">REVIEW</span>
                    ) : (
                      <input
                        type="checkbox"
                        checked={selectedGeneratedTests.includes(test.id)}
                        onChange={() => toggleGeneratedTest(test.id)}
                        disabled={generatedRunLoading}
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    )}
                    <span className="min-w-0">
                      <span className="block text-xs font-bold text-slate-800">{test.name || test.title || test.id}</span>
                      {test.description && <span className="mt-1 block text-[11px] leading-5 text-slate-500">{test.description}</span>}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[10px] leading-5 text-slate-400">Inspection does not click buttons or submit forms. Login and other authenticated workflows need test credentials and explicit test steps.</p>
              <button
                type="button"
                onClick={handleRunGeneratedTests}
                disabled={generatedRunLoading || !selectedGeneratedTests.length}
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {generatedRunLoading ? <><LoaderCircle size={16} className="animate-spin" /> Running generated tests...</> : <><Play size={15} /> Run Selected Tests</>}
              </button>
            </div>
          </div>
        )}

        {generatedRunError && <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">{generatedRunError}</div>}

        {generatedRunResult && (
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h4 className="text-sm font-extrabold text-slate-800">Generated test execution</h4>
              <span className={`rounded-full px-3 py-1 text-[10px] font-bold ${generatedRunResult.success ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                {generatedRunResult.success ? "Completed successfully" : "Execution failed"}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-white p-3"><p className="text-[10px] text-slate-400">Passed</p><p className="mt-1 text-xl font-extrabold text-emerald-600">{generatedRunResult.passed ?? 0}</p></div>
              <div className="rounded-lg bg-white p-3"><p className="text-[10px] text-slate-400">Failed</p><p className="mt-1 text-xl font-extrabold text-amber-600">{generatedRunResult.failed ?? 0}</p></div>
              <div className="rounded-lg bg-white p-3"><p className="text-[10px] text-slate-400">Selected</p><p className="mt-1 text-xl font-extrabold text-slate-800">{selectedGeneratedTests.length}</p></div>
            </div>
            {generatedRunResult.report_url && (
              <a href={getReportUrl(generatedRunResult.report_url)} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50">
                <ExternalLink size={13} /> Open HTML test report
              </a>
            )}
            {Array.isArray(generatedRunResult.screenshots) && generatedRunResult.screenshots.length > 0 && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-white p-3">
                <h5 className="mb-3 text-xs font-extrabold text-slate-800">Automatic failure screenshots</h5>
                <div className="grid gap-3 sm:grid-cols-2">
                  {generatedRunResult.screenshots.map((path) => {
                    const imageUrl = `${API_BASE_URL}/${String(path).replace(/^\/+/, "")}`;
                    return (
                      <a key={path} href={imageUrl} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-lg border border-slate-200">
                        <img src={imageUrl} alt="Automatic Playwright failure screenshot" className="max-h-64 w-full bg-slate-50 object-contain" />
                        <span className="block break-all px-2 py-2 text-[10px] text-slate-500">{path}</span>
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
            {Array.isArray(generatedRunResult.ai_analysis_reports) && generatedRunResult.ai_analysis_reports.length > 0 && (
              <div className="mt-3 rounded-lg border border-indigo-100 bg-white p-3">
                <p className="text-xs font-bold text-indigo-700">AI failure analysis saved</p>
                {generatedRunResult.ai_analysis_reports.map((path) => (
                  <p key={path} className="mt-1 break-all text-[10px] text-slate-500">{path}</p>
                ))}
              </div>
            )}
            {generatedRunResult.output && (
              <details className="mt-4 rounded-lg border border-slate-200 bg-slate-950 p-3">
                <summary className="cursor-pointer text-xs font-bold text-slate-200">View execution output</summary>
                <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap break-words text-[10px] leading-5 text-slate-300">{generatedRunResult.output}</pre>
              </details>
            )}
          </div>
        )}
      </section>

      <section className="premium-card min-w-0 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h3 className="text-sm font-extrabold text-slate-800">
              Execution history
            </h3>
            <p className="mt-1 text-[11px] text-slate-400">
              {filtered.length} saved{" "}
              {filtered.length === 1 ? "execution" : "executions"} shown
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
              <Search size={14} className="text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search URL or title..."
                className="w-40 min-w-0 text-xs outline-none"
              />
            </label>

            <button
              type="button"
              onClick={loadHistory}
              disabled={historyLoading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw
                size={13}
                className={historyLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 px-5 py-3">
          {["All", "Passed", "Failed"].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`rounded-lg px-3 py-1.5 text-[10px] font-bold ${
                filter === status
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-500 hover:bg-slate-200"
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {historyError && (
          <div className="mx-5 mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            Could not load saved history: {historyError}
          </div>
        )}

        <div className="w-full min-w-0 overflow-hidden">
          <table className="data-table w-full table-fixed text-[11px] leading-4 [&_th]:whitespace-normal [&_th]:break-words [&_th]:px-2 [&_th]:py-3 [&_th]:text-[9px] [&_th]:leading-3 [&_td]:min-w-0 [&_td]:whitespace-normal [&_td]:break-words [&_td]:px-2 [&_td]:py-3 [&_td]:align-top">
            <colgroup>
              <col style={{ width: "18%" }} />
              <col style={{ width: "25%" }} />
              <col style={{ width: "9%" }} />
              <col style={{ width: "15%" }} />
              <col style={{ width: "9%" }} />
              <col style={{ width: "11%" }} />
              <col style={{ width: "13%" }} />
            </colgroup>
            <thead>
              <tr>
                <th>EXECUTION</th>
                <th>WEBSITE</th>
                <th>BROWSER</th>
                <th>EXECUTED AT</th>
                <th>RESULT</th>
                <th>AI ANALYSIS</th>
                <th>HTML REPORT</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((test) => (
                <React.Fragment key={test.id}>
                  <tr>
                    <td>
                      <div className="min-w-0">
                        <p className="whitespace-nowrap font-bold text-slate-700">
                          Run #{test.id}
                        </p>
                        <p className="mt-1 whitespace-nowrap text-[10px] leading-4 text-slate-400">
                          Playwright execution
                        </p>
                      </div>
                    </td>

                    <td>
                      <div className="w-full min-w-0">
                        <p className="break-words font-bold text-slate-700">
                          {test.title || "Untitled website"}
                        </p>
                        <a
                          href={test.url}
                          target="_blank"
                          rel="noreferrer"
                          title={test.url}
                          className="mt-1 flex w-full min-w-0 items-start gap-1 text-[9px] leading-4 text-indigo-600 hover:underline"
                        >
                          <span className="min-w-0 break-all [overflow-wrap:anywhere]">{test.url}</span>
                          <ExternalLink size={10} className="mt-0.5 shrink-0" />
                        </a>
                      </div>
                    </td>

                    <td>
                      <span className="inline-flex max-w-full flex-wrap items-center gap-1 text-[10px]">
                        <Globe2 size={11} className="shrink-0" />
                        Chromium
                      </span>
                    </td>

                    <td className="whitespace-normal break-words text-[10px] leading-4 [overflow-wrap:anywhere]">{formatDate(test.executed_at)}</td>

                    <td className="text-center">
                      <div className="flex w-full justify-center">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-bold ${pill(
                            test.test_status
                          )}`}
                        >
                          {test.test_status}
                        </span>
                      </div>
                    </td>

                    <td>
                      {test.test_status === "Failed" ? (
                        <button
                          type="button"
                          onClick={() => toggleAnalysis(test)}
                          disabled={analyzingExecutionId === test.id}
                          className="inline-flex max-w-full items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-indigo-100 bg-indigo-50 px-2 py-1.5 text-[10px] font-bold text-indigo-700 hover:bg-indigo-100 disabled:cursor-wait disabled:opacity-60"
                        >
                          {analyzingExecutionId === test.id ? (
                            <LoaderCircle size={13} className="animate-spin" />
                          ) : (
                            <BrainCircuit size={13} />
                          )}
                          {analyzingExecutionId === test.id
                            ? "Analyzing..."
                            : expandedAnalysis === test.id ? "Hide" : "View"}
                          {analyzingExecutionId !== test.id && (
                            expandedAnalysis === test.id ? (
                              <ChevronUp size={12} />
                            ) : (
                              <ChevronDown size={12} />
                            )
                          )}
                        </button>
                      ) : (
                        <span className="whitespace-nowrap text-[10px] text-slate-400">Not required</span>
                      )}
                    </td>
                    <td>
                      {test.report_url ? (
                        <a
                          href={getReportUrl(test.report_url)}
                          target="_blank"
                          rel="noreferrer"
                          download
                          className="inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-indigo-100 bg-indigo-50 px-2.5 py-2 text-[10px] font-bold text-indigo-700 hover:bg-indigo-100"
                        >
                          <ExternalLink size={12} /> Download
                        </a>
                      ) : (
                        <span className="text-[10px] text-slate-400">Not available</span>
                      )}
                    </td>
                  </tr>

                  {expandedAnalysis === test.id && (
                    <tr>
                      <td colSpan={7} className="w-full">
                        <div className="my-2 w-full min-w-0 max-w-full overflow-hidden rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 sm:p-5">
                          <div className="mb-3 flex flex-wrap items-center gap-2 text-indigo-700">
                            <BrainCircuit size={18} />
                            <h4 className="text-sm font-extrabold">
                              AI Failure Analysis — Run #{test.id}
                            </h4>
                            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[9px] font-bold text-amber-700">
                              Failed
                            </span>
                          </div>

                          <p className="mb-4 break-all text-[11px] text-slate-500">
                            {test.url}
                          </p>

                          {analyzingExecutionId === test.id ? (
                            <div className="flex items-center gap-3 rounded-xl border border-indigo-100 bg-white p-5 text-xs text-slate-600">
                              <LoaderCircle size={18} className="animate-spin text-indigo-600" />
                              Groq AI is investigating this failure and preparing debugging recommendations...
                            </div>
                          ) : test.ai_analysis ? (
                            <div className="w-full min-w-0 max-w-full overflow-hidden rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                              <AIReport content={test.ai_analysis} />
                            </div>
                          ) : analysisErrors[test.id] ? (
                            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-6 text-amber-800">
                              AI analysis could not be generated: {analysisErrors[test.id]}
                            </div>
                          ) : null}
                          {test.test_status === "Failed" && (
                            <FailureScreenshot path={test.screenshot_path} />
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>

          {!historyLoading && filtered.length === 0 && (
            <div className="p-10 text-center text-xs text-slate-400">
              {tests.length === 0
                ? "No saved executions yet. Run a website test to get started."
                : "No executions match your search or filter."}
            </div>
          )}

          {historyLoading && (
            <div className="flex items-center justify-center gap-2 p-8 text-xs text-slate-500">
              <LoaderCircle size={15} className="animate-spin" />
              Loading execution history...
            </div>
          )}
        </div>

      </section>

      <p className="text-center text-[10px] text-slate-400">
        Execution history and AI failure reports are retrieved from FastAPI and
        stored in SQLite. HTML reports are available from their matching execution-history entries.
      </p>
    </div>
  );
}
