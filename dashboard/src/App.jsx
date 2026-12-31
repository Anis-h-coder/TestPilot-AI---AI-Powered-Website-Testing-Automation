import { useEffect, useMemo, useState } from "react";
import { getTestHistory } from "./services/api";
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, BookOpen,
  BrainCircuit, Check, CheckCircle2, ChevronDown, ChevronRight, CircleHelp,
  Clock3, Command, Download, FileBarChart2, FileCode2, FileText, Filter,
  FlaskConical, Gauge, GitBranch, Globe2, LayoutDashboard, LifeBuoy,
  Menu, MoreHorizontal, Play, Plus, Search, Settings, ShieldCheck,
  Sparkles, Terminal, TrendingUp, X, XCircle, Zap,
} from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import TestCases from "./pages/TestCases";
import AIAnalysis from "./pages/AIAnalysis";
import Reports from "./pages/Reports";
import SettingsPage from "./pages/Settings";

const navigation = [
  { label: "Overview", icon: LayoutDashboard, group: "WORKSPACE" },
  { label: "Test Cases", icon: FlaskConical, group: "WORKSPACE" },
  { label: "AI Analysis", icon: BrainCircuit, group: "WORKSPACE" },
  { label: "Reports", icon: FileBarChart2, group: "WORKSPACE" },
  { label: "Settings", icon: Settings, group: "PREFERENCES" },
];

function cn(...classes) { return classes.filter(Boolean).join(" "); }

function Sidebar({ activePage, onNavigate, mobileOpen, onClose }) {
  return <>
    {mobileOpen && <button aria-label="Close navigation" onClick={onClose} className="fixed inset-0 z-40 bg-slate-950/30 md:hidden" />}
    <aside className={cn("fixed inset-y-0 left-0 z-50 flex w-[258px] flex-col border-r border-slate-200/80 bg-white px-4 py-5 transition-transform md:sticky md:top-0 md:z-20 md:h-screen md:translate-x-0", mobileOpen ? "translate-x-0" : "-translate-x-full")}>
      <div className="flex items-center gap-3 px-2 pb-8">
        <div className="brand-mark"><BrainCircuit size={23} strokeWidth={2.2}/></div>
        <div><p className="text-[16px] font-extrabold tracking-[-.04em] text-slate-900">TestPilot <span className="text-indigo-600">AI</span></p><p className="mt-0.5 text-[9px] font-bold tracking-[.2em] text-slate-400">QUALITY ENGINE</p></div>
        <button onClick={onClose} className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-slate-100 md:hidden"><X size={18}/></button>
      </div>
      <div className="px-3 pb-2 text-[10px] font-bold tracking-[.16em] text-slate-400">NAVIGATION</div>
      <nav className="space-y-1">
        {navigation.map(({label, icon: Icon, group}, index) => (
          <div key={label}>
            {(index === 0 || navigation[index - 1].group !== group) && index !== 0 && <p className="mb-2 mt-7 px-3 text-[10px] font-bold tracking-[.16em] text-slate-400">{group}</p>}
            <button onClick={() => { onNavigate(label); onClose(); }} className={cn("nav-link", activePage === label && "nav-link-active")}>
              <Icon size={18}/><span>{label}</span>{activePage === label && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-600"/>}
            </button>
          </div>
        ))}
      </nav>
      <div className="mt-auto">
        <div className="assist-card">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/15"><Sparkles size={18}/></div>
          <p className="text-sm font-bold">AI test assistant</p>
          <p className="mt-1.5 text-[11px] leading-5 text-indigo-100/80">Turn failed runs into clear debugging steps.</p>
          <button onClick={() => {onNavigate("AI Analysis"); onClose();}} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-3 py-2.5 text-xs font-bold text-indigo-700 hover:bg-indigo-50">Explore assistant <ArrowUpRight size={14}/></button>
        </div>
        <div className="mt-5 flex items-center gap-3 rounded-xl px-2 py-3">
          <div className="avatar">QA</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-slate-800">QA Workspace</p><p className="text-[10px] text-slate-400">Free workspace</p></div><MoreHorizontal size={17} className="text-slate-400"/>
        </div>
      </div>
    </aside>
  </>;
}

function Header({ activePage, onMenu }) {
  const [query, setQuery] = useState("");
  return <header className="sticky top-0 z-30 -mx-4 mb-7 border-b border-slate-200/70 bg-[#f7f8fc]/90 px-4 py-4 backdrop-blur-xl sm:-mx-7 sm:px-7 lg:-mx-10 lg:px-10">
    <div className="flex items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-3">
        <button onClick={onMenu} className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 md:hidden"><Menu size={18}/></button>
        <div className="min-w-0"><div className="mb-1 hidden items-center gap-2 text-[10px] font-semibold tracking-[.12em] text-slate-400 sm:flex"><span>WORKSPACE</span><ChevronRight size={12}/><span className="text-indigo-600">{activePage.toUpperCase()}</span></div><h1 className="truncate text-xl font-extrabold tracking-[-.04em] text-slate-900 sm:text-[23px]">{activePage}</h1></div>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <label className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm shadow-slate-200/30 md:flex"><Search size={15} className="text-slate-400"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search workspace" className="w-32 bg-transparent text-xs outline-none placeholder:text-slate-400 lg:w-44"/><kbd className="rounded border border-slate-200 px-1.5 py-0.5 text-[9px] text-slate-400">⌘ K</kbd></label>
        <button aria-label="Notifications" className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 shadow-sm hover:text-indigo-600"><Bell size={17}/><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-indigo-500 ring-2 ring-white"/></button>
        <div className="hidden h-8 w-px bg-slate-200 sm:block"/>
        <button className="flex items-center gap-2 rounded-xl p-1.5 pr-2 hover:bg-white"><div className="avatar">QA</div><ChevronDown size={14} className="hidden text-slate-400 sm:block"/></button>
      </div>
    </div>
  </header>;
}

function MetricCard({ label, value, detail, trend, icon: Icon, tone }) {
  const tones = { indigo: "metric-icon-indigo", violet: "metric-icon-violet", amber: "metric-icon-amber", cyan: "metric-icon-cyan" };
  return <div className="premium-card p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-200/50">
    <div className="flex items-start justify-between"><div><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-3 text-[29px] font-extrabold tracking-[-.05em] text-slate-900">{value}</p></div><div className={cn("metric-icon", tones[tone])}><Icon size={19}/></div></div>
    <div className="mt-3 flex items-center justify-between gap-2"><span className="text-[11px] text-slate-400">{detail}</span><span className={cn("inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold", trend.startsWith("-") ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-700")}><TrendingUp size={11}/>{trend}</span></div>
  </div>;
}

function StatusPill({ status }) {
  const pass = status === "Passed" || status === "Completed";
  return <span className={cn("status-pill", pass ? "status-pass" : "status-fail")}><span className="h-1.5 w-1.5 rounded-full bg-current"/>{status}</span>;
}

function Overview({ onNavigate }) {
  const [period, setPeriod] = useState("7 days");
  const [executions, setExecutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadExecutions = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getTestHistory();
      setExecutions(Array.isArray(data.executions) ? data.executions : []);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Could not load execution history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadExecutions(); }, []);

  const filteredExecutions = useMemo(() => {
    if (period === "All time") return executions;
    const days = Number.parseInt(period, 10);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return executions.filter((item) => {
      const date = new Date(String(item.executed_at || "").replace(" ", "T"));
      return !Number.isNaN(date.getTime()) && date >= cutoff;
    });
  }, [executions, period]);

  const passed = filteredExecutions.filter((item) => item.test_status === "Passed").length;
  const failed = filteredExecutions.filter((item) => item.test_status === "Failed").length;
  const total = filteredExecutions.length;
  const passRate = total ? ((passed / total) * 100).toFixed(1) : "0.0";

  const activity = useMemo(() => {
    const grouped = new Map();
    filteredExecutions.forEach((item) => {
      const raw = String(item.executed_at || "").slice(0, 10);
      if (!raw) return;
      const current = grouped.get(raw) || { date: raw, passed: 0, failed: 0 };
      if (item.test_status === "Passed") current.passed += 1;
      else current.failed += 1;
      grouped.set(raw, current);
    });
    return [...grouped.values()].sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredExecutions]);

  const recentTests = filteredExecutions.slice(0, 5);
  const chartData = [{ name: "Passed", value: passed }, { name: "Failed", value: failed }];
  const formatDate = (value) => value ? String(value).replace("T", " ").slice(0, 16) : "—";

  return <div className="space-y-6 animate-in">
    <section className="hero-panel">
      <div className="relative z-10 max-w-xl">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-[.12em] text-indigo-100"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_9px_#6ee7b7]"/> TEST ENVIRONMENT READY</div>
        <h2 className="text-2xl font-extrabold leading-tight tracking-[-.04em] text-white sm:text-[30px]">Quality starts with<br/>confidence in every test.</h2>
        <p className="mt-3 max-w-md text-xs leading-6 text-indigo-100/80 sm:text-sm">Run browser checks, review real execution results and understand failures with AI-powered analysis.</p>
        <div className="mt-6 flex flex-wrap gap-3"><button onClick={()=>onNavigate("Test Cases")} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-indigo-700 shadow-lg shadow-indigo-950/10 hover:bg-indigo-50"><Play size={14} fill="currentColor"/> Open test cases</button><button onClick={()=>onNavigate("AI Analysis")} className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15"><Sparkles size={14}/> AI insights</button></div>
      </div>
      <div className="hero-orbit hero-orbit-one"/><div className="hero-orbit hero-orbit-two"/><div className="hero-glow"/>
      <div className="hero-code hidden xl:block"><div className="mb-3 flex items-center gap-1.5"><i/><i/><i/><span className="ml-2 text-[9px] text-indigo-200/60">Playwright · Python</span></div><p><span className="text-violet-200">page</span>.goto(<span className="text-emerald-200">url</span>)</p><p className="pl-3"><span className="text-violet-200">assert</span> response.ok</p><p className="pl-3">capture failure screenshot</p><div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3 text-[9px] text-emerald-200"><CheckCircle2 size={12}/> Live execution history</div></div>
    </section>

    {error && <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">{error} <button onClick={loadExecutions} className="ml-2 font-bold underline">Retry</button></div>}

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Total test runs" value={loading ? "—" : total} detail="Saved executions" trend="Live" icon={FlaskConical} tone="indigo"/>
      <MetricCard label="Passed tests" value={loading ? "—" : passed} detail="Successful executions" trend="Live" icon={CheckCircle2} tone="violet"/>
      <MetricCard label="Failed tests" value={loading ? "—" : failed} detail="Require review" trend="Live" icon={XCircle} tone="amber"/>
      <MetricCard label="Success rate" value={loading ? "—" : `${passRate}%`} detail="Based on saved runs" trend="Live" icon={Gauge} tone="cyan"/>
    </div>

    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(270px,.85fr)]">
      <section className="premium-card p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><p className="section-eyebrow">PERFORMANCE</p><h3 className="section-title mt-1">Test execution activity</h3><p className="mt-1 text-[11px] text-slate-400">Daily saved Playwright results</p></div><div className="flex gap-2"><select value={period} onChange={e=>setPeriod(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 outline-none focus:border-indigo-300"><option>7 days</option><option>30 days</option><option>90 days</option><option>All time</option></select><button onClick={loadExecutions} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600">Refresh</button></div></div>
        {activity.length ? (
          <div className="h-[260px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={activity}
                barGap={8}
                barCategoryGap="28%"
                margin={{ top: 12, right: 8, left: -22, bottom: 4 }}
              >
                <CartesianGrid stroke="#edf0f6" strokeDasharray="3 5" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 10, fill: "#94a3b8" }}
                  tickFormatter={(value) => {
                    const date = new Date(`${value}T00:00:00`);
                    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
                  }}
                  dy={8}
                />
                <YAxis
                  allowDecimals={false}
                  domain={[0, "dataMax + 1"]}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 10, fill: "#94a3b8" }}
                  width={34}
                />
                <Tooltip
                  cursor={{ fill: "#f6f7fb", radius: 8 }}
                  contentStyle={{ border: "1px solid #e7eaf2", borderRadius: 12, boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)", fontSize: 11, padding: "10px 12px" }}
                  labelFormatter={(value) => {
                    const date = new Date(`${value}T00:00:00`);
                    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
                  }}
                />
                <Bar dataKey="passed" name="Passed" fill="#6658e8" radius={[6, 6, 0, 0]} maxBarSize={30} />
                <Bar dataKey="failed" name="Failed" fill="#e5a93d" radius={[6, 6, 0, 0]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex h-[245px] items-center justify-center text-center text-xs text-slate-400">
            {loading ? "Loading execution activity…" : "No saved executions in this period yet."}
          </div>
        )}
        <div className="mt-3 flex items-center gap-5 border-t border-slate-100 pt-4"><span className="flex items-center gap-2 text-[10px] font-semibold text-slate-500"><i className="h-2 w-2 rounded-full bg-indigo-500"/> Passed</span><span className="flex items-center gap-2 text-[10px] font-semibold text-slate-500"><i className="h-2 w-2 rounded-full bg-amber-400"/> Failed</span><span className="ml-auto text-[10px] text-slate-400">Live SQLite data</span></div>
      </section>

      <section className="premium-card p-5 sm:p-6">
        <p className="section-eyebrow">QUALITY OVERVIEW</p><h3 className="section-title mt-1">Execution health</h3><p className="mt-1 text-[11px] text-slate-400">Current period distribution</p>
        {total ? <><div className="relative mx-auto mt-3 h-[180px] max-w-[230px]"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={chartData} dataKey="value" innerRadius={62} outerRadius={79} paddingAngle={4} stroke="none" startAngle={90} endAngle={-270}><Cell fill="#6658e8"/><Cell fill="#d69a38"/></Pie><Tooltip/></PieChart></ResponsiveContainer><div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><span className="text-3xl font-extrabold tracking-tight text-slate-900">{passRate}%</span><span className="text-[10px] font-medium text-slate-400">pass rate</span></div></div><div className="space-y-3"><div className="flex items-center justify-between text-xs"><span className="text-slate-500">Passed</span><strong className="text-slate-800">{passed} <span className="ml-1 font-medium text-slate-400">{((passed/total)*100).toFixed(1)}%</span></strong></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-500" style={{width:`${(passed/total)*100}%`}}/></div><div className="flex items-center justify-between text-xs"><span className="text-slate-500">Failed</span><strong className="text-slate-800">{failed} <span className="ml-1 font-medium text-slate-400">{((failed/total)*100).toFixed(1)}%</span></strong></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-amber-400" style={{width:`${(failed/total)*100}%`}}/></div></div></> : <div className="flex h-[245px] items-center justify-center text-center text-xs text-slate-400">{loading ? "Loading…" : "Run a website test to see execution health."}</div>}
      </section>
    </div>

    <section className="premium-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6"><div><p className="section-eyebrow">LATEST RUNS</p><h3 className="section-title mt-1">Recent test activity</h3></div><button onClick={()=>onNavigate("Test Cases")} className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800">View all tests <ArrowUpRight size={14}/></button></div>
      <div className="overflow-x-auto"><table className="data-table"><thead><tr><th>EXECUTION</th><th>WEBSITE</th><th>EXECUTED AT</th><th>STATUS</th></tr></thead><tbody>{recentTests.map(test=><tr key={test.id}><td><span className="font-semibold text-slate-700">#{test.id}</span></td><td><a href={test.url} target="_blank" rel="noreferrer" className="max-w-[260px] truncate font-semibold text-indigo-600 hover:underline">{test.title || test.url}</a></td><td>{formatDate(test.executed_at)}</td><td><StatusPill status={test.test_status}/></td></tr>)}{!recentTests.length && <tr><td colSpan="4" className="py-8 text-center text-xs text-slate-400">{loading ? "Loading saved executions…" : "No test executions found. Run your first test from Test Cases."}</td></tr>}</tbody></table></div>
    </section>
    <p className="text-center text-[10px] text-slate-400">All metrics and recent activity are calculated from saved TestPilot AI execution history.</p>
  </div>;
}

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const page = useMemo(() => ({
    "Overview": <Overview onNavigate={setActivePage}/>,
    "Test Cases": <TestCases/>,
    "AI Analysis": <AIAnalysis/>,
    "Reports": <Reports/>,
    "Settings": <SettingsPage/>,
  }[activePage]), [activePage]);
  return <div className="min-h-screen bg-[#f7f8fc] text-slate-800 md:flex">
    <Sidebar activePage={activePage} onNavigate={setActivePage} mobileOpen={mobileOpen} onClose={()=>setMobileOpen(false)}/>
    <main className="min-w-0 flex-1 px-4 pb-8 sm:px-7 lg:px-10">
      <Header activePage={activePage} onMenu={()=>setMobileOpen(true)}/>
      <div className="mx-auto max-w-[1500px]">{page}</div>
      <footer className="mx-auto mt-9 flex max-w-[1500px] flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-5 text-[10px] text-slate-400"><span>© 2026 TestPilot AI · Website Testing Automation</span><span className="flex items-center gap-4"><span className="inline-flex items-center gap-1"><LifeBuoy size={12}/> Help centre</span><span className="inline-flex items-center gap-1"><ShieldCheck size={12}/> Workspace secured</span></span></footer>
    </main>
  </div>;
}
export default App;
