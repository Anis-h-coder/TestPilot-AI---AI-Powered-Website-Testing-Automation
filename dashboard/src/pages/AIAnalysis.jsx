
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  BrainCircuit,
  Sparkles,
  CheckCircle2,
  Copy,
  Lightbulb,
  ShieldAlert,
  LoaderCircle,
  XCircle,
  FileText,
  Code2,
} from "lucide-react";

import api from "../services/api";

const sampleError =
  "TimeoutError: locator.click: Timeout 30000ms exceeded. Element button#login was not visible. The login button may be hidden or covered by another element.";

export default function AIAnalysis() {
  const [errorMessage, setErrorMessage] = useState(sampleError);
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleAnalyze = async () => {
    if (!errorMessage.trim()) {
      setError("Please enter a Playwright failure message.");
      return;
    }

    setLoading(true);
    setError("");
    setAnalysis("");

    try {
      const response = await api.post("/api/analyze-failure", {
        error_message: errorMessage,
      });

      setAnalysis(response.data.analysis);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to connect to the AI analyzer."
      );
    } finally {
      setLoading(false);
    }
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Unable to copy content.");
    }
  };

  const markdownComponents = {
    h1: ({ children }) => (
      <h2 className="mb-3 mt-7 text-xl font-extrabold text-slate-900">
        {children}
      </h2>
    ),

    h2: ({ children }) => (
      <h2 className="mb-3 mt-7 border-b border-slate-100 pb-2 text-lg font-extrabold text-slate-800">
        {children}
      </h2>
    ),

    h3: ({ children }) => (
      <h3 className="mb-2 mt-5 text-sm font-extrabold text-indigo-700">
        {children}
      </h3>
    ),

    p: ({ children }) => (
      <p className="my-3 text-sm leading-7 text-slate-600">
        {children}
      </p>
    ),

    ul: ({ children }) => (
      <ul className="my-4 list-disc space-y-2 pl-6 text-sm leading-7 text-slate-600">
        {children}
      </ul>
    ),

    ol: ({ children }) => (
      <ol className="my-4 list-decimal space-y-2 pl-6 text-sm leading-7 text-slate-600">
        {children}
      </ol>
    ),

    li: ({ children }) => (
      <li className="pl-1">{children}</li>
    ),

    strong: ({ children }) => (
      <strong className="font-bold text-slate-800">
        {children}
      </strong>
    ),

    blockquote: ({ children }) => (
      <blockquote className="my-4 rounded-r-xl border-l-4 border-indigo-400 bg-indigo-50/60 px-4 py-3">
        {children}
      </blockquote>
    ),

    table: ({ children }) => (
      <div className="my-5 overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full border-collapse text-left text-xs">
          {children}
        </table>
      </div>
    ),

    thead: ({ children }) => (
      <thead className="bg-indigo-50 text-indigo-900">
        {children}
      </thead>
    ),

    th: ({ children }) => (
      <th className="border-b border-slate-200 px-4 py-3 font-extrabold">
        {children}
      </th>
    ),

    td: ({ children }) => (
      <td className="border-b border-slate-100 px-4 py-3 leading-5 text-slate-600">
        {children}
      </td>
    ),

    hr: () => (
      <hr className="my-6 border-slate-200" />
    ),

    code: ({ children, className, ...props }) => {
      const isBlock = Boolean(className);

      return isBlock ? (
        <code
          className="block whitespace-pre text-xs leading-6 text-emerald-200"
          {...props}
        >
          {children}
        </code>
      ) : (
        <code
          className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-xs font-semibold text-indigo-700"
          {...props}
        >
          {children}
        </code>
      );
    },

    pre: ({ children }) => {
      const codeText =
        children?.props?.children?.toString() || "";

      return (
        <div className="my-5 overflow-hidden rounded-xl border border-slate-700 bg-[#171b31] shadow-lg">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
              <Code2 size={15} className="text-violet-300" />
              Playwright Python code
            </div>

            <button
              onClick={() => copyText(codeText)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white hover:bg-white/20"
            >
              <Copy size={12} />
              Copy code
            </button>
          </div>

          <pre className="overflow-x-auto p-4 text-xs leading-6">
            {children}
          </pre>
        </div>
      );
    },
  };

  return (
    <div className="animate-in space-y-6">

      {/* Hero section */}
      <section className="relative overflow-hidden rounded-[20px] bg-gradient-to-br from-[#242b70] via-[#403a9e] to-[#6859d7] p-6 text-white sm:p-7">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-wider text-indigo-100">
            <Sparkles size={13} />
            AI INVESTIGATION ENGINE
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Understand the failure.
            <br />
            Move faster to the fix.
          </h2>

          <p className="mt-3 max-w-lg text-xs leading-6 text-indigo-100/80">
            Analyze Playwright failures using Groq AI and receive
            detailed debugging recommendations.
          </p>
        </div>

        <div className="absolute -right-8 -top-16 h-64 w-64 rounded-full border border-white/10 shadow-[0_0_0_25px_#ffffff08,0_0_0_55px_#ffffff05]" />
      </section>

      {/* Error input */}
      <section className="premium-card p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <BrainCircuit size={19} className="text-indigo-600" />
          <h3 className="section-title">
            Analyze test failure
          </h3>
        </div>

        <label className="mb-2 block text-xs font-bold text-slate-600">
          Playwright error message
        </label>

        <textarea
          value={errorMessage}
          onChange={(e) => setErrorMessage(e.target.value)}
          rows={5}
          placeholder="Paste your Playwright error message..."
          className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[10px] text-slate-400">
            Powered by Groq + FastAPI
          </p>

          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles size={17} />
                Analyze Failure
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <XCircle size={18} className="mt-0.5 shrink-0 text-amber-600" />
            <p className="text-xs text-amber-800">{error}</p>
          </div>
        )}
      </section>

      {/* Loading state */}
      {loading && (
        <section className="premium-card p-8 text-center">
          <LoaderCircle
            size={30}
            className="mx-auto animate-spin text-indigo-600"
          />
          <h3 className="mt-4 text-sm font-extrabold text-slate-800">
            AI is investigating your failure...
          </h3>
          <p className="mt-2 text-xs text-slate-400">
            Analyzing error details and generating debugging recommendations.
          </p>
        </section>
      )}

      {/* Formatted AI report */}
      {analysis && !loading && (
        <section className="premium-card overflow-hidden">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-50 p-2.5">
                <CheckCircle2 size={21} className="text-emerald-600" />
              </div>

              <div>
                <h3 className="text-sm font-extrabold text-slate-800">
                  AI investigation report
                </h3>
                <p className="mt-1 text-[10px] text-slate-400">
                  Groq-generated failure analysis
                </p>
              </div>
            </div>

            <button
              onClick={() => copyText(analysis)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              <Copy size={14} />
              {copied ? "Copied!" : "Copy full report"}
            </button>
          </div>

          <div className="border-b border-indigo-100 bg-indigo-50/60 p-4">
            <div className="flex items-center gap-2">
              <Lightbulb size={17} className="text-indigo-600" />
              <p className="text-xs font-extrabold text-indigo-900">
                AI analysis completed
              </p>
            </div>

            <p className="mt-1 text-xs leading-5 text-indigo-700">
              Review the findings and validate the suggested fixes
              against your actual application.
            </p>
          </div>

          <div className="p-5 sm:p-7">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={markdownComponents}
            >
              {analysis}
            </ReactMarkdown>
          </div>

          <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50 px-5 py-4">
            <ShieldAlert size={15} className="text-amber-500" />
            <p className="text-[10px] leading-5 text-slate-500">
              AI recommendations should be reviewed and tested before
              changing your automation scripts.
            </p>
          </div>
        </section>
      )}

      {/* Initial state */}
      {!analysis && !loading && !error && (
        <section className="premium-card p-8 text-center">
          <FileText size={30} className="mx-auto text-slate-300" />
          <h3 className="mt-3 text-sm font-bold text-slate-700">
            Your investigation report will appear here
          </h3>
          <p className="mt-2 text-xs text-slate-400">
            Submit a Playwright error to generate your formatted
            AI debugging report.
          </p>
        </section>
      )}

    </div>
  );
}
