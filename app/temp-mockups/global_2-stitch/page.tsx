"use client";

import { useMemo, useState, useCallback } from "react";
import Link from "next/link";
import { Playfair_Display, Geist, Geist_Mono } from "next/font/google";
import { Menu, Search, RefreshCcw, X } from "lucide-react";
import { useTableSelection } from "@/context/TableSelectionContext";
import { useAggregatedTransactions } from "@/lib/hooks/useAggregatedTransactions";
import { usePageState } from "@/lib/hooks/usePageState";
import { Button } from "@/components/ui/button";
import type { Transaction } from "@/types/transaction";

const headingFont = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const bodyFont = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const monoFont = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

type CategoryItem = {
  category: string;
  amount: number;
  percentage: number;
};

type MonthPoint = {
  key: string;
  label: string;
  value: number;
};

const EXPENSE_EXCLUSIONS = [
  "PAGTO DEBITO AUTOMATICO",
  "Pagamento fatura anterior",
  "Inter MC Credit card",
  "Rico Visa Credit card",
];

const RESPONSIBLE_EXCLUSIONS = [
  "PAGAMENTO ON LINE",
  "PAGTO DEBITO AUTOMATICO",
  "CRED COMPRA INTERNAC",
  "EST IOF TRANS INTERNAC",
];

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatCompactThousands(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  })
    .format(amount)
    .toLowerCase();
}

function formatDateDot(dateText: string | null): string {
  if (!dateText) return "N/A";
  const date = new Date(dateText);
  if (Number.isNaN(date.getTime())) return "N/A";
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}.${m}.${d}`;
}

function toMonthKey(dateText: string): string {
  const date = new Date(dateText);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

function toMonthLabel(key: string): string {
  const [year, month] = key.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

function buildChartPath(points: MonthPoint[]) {
  if (points.length === 0) {
    return { line: "", area: "", circles: [] as { x: number; y: number }[] };
  }

  const width = 1000;
  const height = 400;
  const topPadding = 40;
  const bottomPadding = 50;

  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const circles = points.map((point, index) => {
    const x =
      points.length === 1 ? width / 2 : (index * width) / (points.length - 1);
    const normalized = (point.value - min) / range;
    const y =
      height -
      bottomPadding -
      normalized * (height - topPadding - bottomPadding);
    return { x, y };
  });

  const line = circles
    .map(
      (p, index) =>
        `${index === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`,
    )
    .join(" ");

  const area = `${line} L ${width} ${height} L 0 ${height} Z`;

  return { line, area, circles };
}

export default function Global2StitchMockupPage() {
  const [showSidebar, setShowSidebar] = useState(true);

  const {
    tables,
    selectedTables,
    loading: tablesLoading,
    error: tablesError,
    toggleTableSelection,
    selectAllTables,
    deselectAllTables,
    refetch: refetchTables,
    user,
  } = useTableSelection();

  const {
    transactions,
    tableNetValues,
    loading: transactionsLoading,
    error: transactionsError,
    refetch: refetchTransactions,
    selectedTablesCount,
  } = useAggregatedTransactions({
    selectedTables,
    enabled: selectedTables.length > 0,
  });

  const { renderContent } = usePageState({
    loading: tablesLoading,
    error: tablesError || transactionsError,
    user,
  });

  const nonAutomaticTransactions = useMemo(
    () =>
      transactions.filter(
        (t) =>
          !EXPENSE_EXCLUSIONS.includes(t.Description || "") &&
          !EXPENSE_EXCLUSIONS.includes(t.Category || ""),
      ),
    [transactions],
  );

  const expenseCategories = useMemo<CategoryItem[]>(() => {
    const expenseByCategory = new Map<string, number>();

    nonAutomaticTransactions.forEach((t) => {
      const category =
        (t.Category || "Uncategorized").trim() || "Uncategorized";
      const amount = t.Amount || 0;
      if (amount < 0) {
        expenseByCategory.set(
          category,
          (expenseByCategory.get(category) || 0) + Math.abs(amount),
        );
      }
    });

    if (expenseByCategory.size === 0) {
      nonAutomaticTransactions.forEach((t) => {
        const category =
          (t.Category || "Uncategorized").trim() || "Uncategorized";
        const amount = Math.abs(t.Amount || 0);
        expenseByCategory.set(
          category,
          (expenseByCategory.get(category) || 0) + amount,
        );
      });
    }

    const sorted = [...expenseByCategory.entries()]
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    const total = sorted.reduce((sum, item) => sum + item.amount, 0) || 1;

    return sorted.map((item) => ({
      ...item,
      percentage: (item.amount / total) * 100,
    }));
  }, [nonAutomaticTransactions]);

  const monthlyEvolution = useMemo<MonthPoint[]>(() => {
    const byMonth = new Map<string, number>();

    nonAutomaticTransactions.forEach((t) => {
      if (!t.Date) return;
      const monthKey = toMonthKey(t.Date);
      byMonth.set(monthKey, (byMonth.get(monthKey) || 0) + (t.Amount || 0));
    });

    const ordered = [...byMonth.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-4);

    let cumulative = 0;
    return ordered.map(([key, monthlyNet]) => {
      cumulative += monthlyNet;
      return {
        key,
        label: toMonthLabel(key),
        value: cumulative,
      };
    });
  }, [nonAutomaticTransactions]);

  const chart = useMemo(
    () => buildChartPath(monthlyEvolution),
    [monthlyEvolution],
  );

  const detailedRows = useMemo(() => {
    return nonAutomaticTransactions.slice(0, 83);
  }, [nonAutomaticTransactions]);

  const repositoryCards = useMemo(() => {
    return [...tableNetValues].slice(0, 6);
  }, [tableNetValues]);

  const netAccumulation = useMemo(
    () => tableNetValues.reduce((sum, t) => sum + Math.max(0, t.netValue), 0),
    [tableNetValues],
  );

  const filteredThroughput = useMemo(() => {
    return transactions.filter(
      (t) => !RESPONSIBLE_EXCLUSIONS.includes(t.Description || ""),
    ).length;
  }, [transactions]);

  const groupedTables = useMemo(() => {
    const groups = new Map<string, typeof tables>();

    tables.forEach((table) => {
      const groupKey = table.name.includes("_")
        ? table.name.split("_")[0]
        : "OTHER";
      if (!groups.has(groupKey)) {
        groups.set(groupKey, []);
      }
      groups.get(groupKey)?.push(table);
    });

    return [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [tables]);

  const handleRefresh = useCallback(async () => {
    await refetchTables();
    await refetchTransactions();
  }, [refetchTables, refetchTransactions]);

  const earlyReturn = renderContent();
  if (earlyReturn) return earlyReturn;

  return (
    <div
      className={`${bodyFont.className} overflow-x-hidden bg-[#f8fafc] text-slate-700`}
    >
      <header className="sticky top-0 z-50 flex h-[72px] w-full items-center justify-between border-b border-slate-100 bg-[#f8fafc]/90 px-[24px] backdrop-blur-sm lg:px-[64px]">
        <div className="flex items-center gap-16">
          <h1
            className={`${headingFont.className} text-2xl font-bold tracking-tight text-slate-700`}
          >
            FINKER
          </h1>
          <nav className="hidden items-center gap-10 md:flex">
            <Link
              href="#"
              className="border-b border-slate-700 pb-1 text-xs font-semibold uppercase tracking-[0.24em] text-slate-700"
            >
              Journal
            </Link>
            <Link
              href="/global_2"
              className="text-xs font-medium uppercase tracking-[0.24em] text-slate-500 transition-colors hover:text-slate-700"
            >
              Ledger
            </Link>
            <Link
              href="/global_2/chart"
              className="text-xs font-medium uppercase tracking-[0.24em] text-slate-500 transition-colors hover:text-slate-700"
            >
              Analysis
            </Link>
            <Link
              href="/profile"
              className="text-xs font-medium uppercase tracking-[0.24em] text-slate-500 transition-colors hover:text-slate-700"
            >
              Config
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-8">
          <div className="flex items-center gap-6">
            <button
              type="button"
              className="text-slate-500 transition-colors hover:text-slate-700"
              aria-label="Search"
            >
              <Search size={18} />
            </button>
            <button
              type="button"
              className="text-slate-500 transition-colors hover:text-slate-700"
              aria-label="Toggle data sources"
              onClick={() => setShowSidebar((prev) => !prev)}
            >
              <Menu size={18} />
            </button>
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 text-[10px] font-bold">
              {user?.email?.slice(0, 2).toUpperCase() || "JS"}
            </div>
          </div>
        </div>
      </header>

      <main
        className={`mx-auto max-w-5xl px-[24px] py-20 transition-[padding] duration-300 ${
          showSidebar ? "xl:pr-[424px]" : "xl:pr-[24px]"
        }`}
      >
        <div className="space-y-32">
          <header className="mx-auto max-w-3xl space-y-6 text-center">
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-500/70">
                Consolidated Performance
              </span>
              <h2
                className={`${headingFont.className} text-5xl leading-tight text-slate-700 md:text-7xl`}
              >
                Your Financial Narrative
              </h2>
              <p className="text-lg font-light leading-relaxed text-slate-500">
                A refined overview of your asset evolution across aggregated
                repositories. Balance, flow, and kinetic growth captured in a
                single editorial perspective.
              </p>
            </header>

          <section className="space-y-12">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-8">
                <div className="space-y-1">
                  <h3
                    className={`${headingFont.className} text-2xl text-slate-700`}
                  >
                    Monthly Asset Evolution
                  </h3>
                  <p className="text-sm text-slate-500">
                    Aggregate value trajectory over the current fiscal quarter
                  </p>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-emerald-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Growth Optimized
                </div>
              </div>

              <div className="relative aspect-[21/9] w-full">
                {monthlyEvolution.length > 0 ? (
                  <svg
                    viewBox="0 0 1000 400"
                    preserveAspectRatio="none"
                    className="h-full w-full"
                  >
                    <defs>
                      <linearGradient
                        id="chartGradient"
                        x1="0%"
                        y1="0%"
                        x2="0%"
                        y2="100%"
                      >
                        <stop
                          offset="0%"
                          stopColor="#334155"
                          stopOpacity="0.05"
                        />
                        <stop
                          offset="100%"
                          stopColor="#334155"
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>

                    <line
                      x1="0"
                      y1="100"
                      x2="1000"
                      y2="100"
                      stroke="#f1f5f9"
                      strokeWidth="1"
                    />
                    <line
                      x1="0"
                      y1="200"
                      x2="1000"
                      y2="200"
                      stroke="#f1f5f9"
                      strokeWidth="1"
                    />
                    <line
                      x1="0"
                      y1="300"
                      x2="1000"
                      y2="300"
                      stroke="#f1f5f9"
                      strokeWidth="1"
                    />

                    <path d={chart.area} fill="url(#chartGradient)" />
                    <path
                      d={chart.line}
                      className="line-glow"
                      fill="none"
                      stroke="#334155"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />

                    {chart.circles.map((point, index) => (
                      <circle
                        key={`${point.x}-${point.y}`}
                        cx={point.x}
                        cy={point.y}
                        r={index === chart.circles.length - 1 ? 4 : 3.8}
                        fill={
                          index === chart.circles.length - 1
                            ? "#334155"
                            : "white"
                        }
                        stroke="#334155"
                        strokeWidth="2"
                      />
                    ))}
                  </svg>
                ) : (
                  <div className="flex h-full items-center justify-center border border-dashed border-slate-300 text-sm text-slate-500">
                    Select data tables to render monthly evolution.
                  </div>
                )}

                <div className="absolute -bottom-8 flex w-full justify-between text-[10px] font-bold uppercase tracking-[0.24em] text-slate-500/60">
                  {monthlyEvolution.length > 0 ? (
                    monthlyEvolution.map((point) => (
                      <span key={point.key}>{point.label}</span>
                    ))
                  ) : (
                    <>
                      <span>April 2026</span>
                      <span>May 2026</span>
                      <span>June 2026</span>
                      <span>July 2026</span>
                    </>
                  )}
                </div>
              </div>
            </section>

          <section className="space-y-12">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-8">
                <div className="space-y-1">
                  <h3
                    className={`${headingFont.className} text-2xl text-slate-700`}
                  >
                    Expense Categories
                  </h3>
                  <p className="text-sm text-slate-500">
                    Functional allocation of outflow across primary domains
                  </p>
                </div>
                <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-slate-500/70">
                  Period: Current Selection
                </div>
              </div>

              <div className="mx-auto max-w-3xl space-y-10 py-4">
                {expenseCategories.length > 0 ? (
                  expenseCategories.map((item, index) => (
                    <div key={item.category} className="group space-y-3">
                      <div className="flex items-end justify-between gap-4">
                        <div className="space-y-1">
                          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-700 transition-all group-hover:italic">
                            {item.category}
                          </p>
                          <p
                            className={`${monoFont.className} text-sm text-slate-500/80`}
                          >
                            {formatCurrency(item.amount)}
                          </p>
                        </div>
                        <span
                          className={`${monoFont.className} text-[10px] font-bold text-slate-700/80`}
                        >
                          {item.percentage.toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-[2px] w-full overflow-hidden bg-slate-700/5">
                        <div
                          className={`h-full transition-all duration-1000 ease-out ${
                            index === 0
                              ? "bg-slate-700"
                              : index === 1
                                ? "bg-slate-500/70"
                                : index === 2
                                  ? "bg-slate-500/50"
                                  : "bg-slate-500/35"
                          }`}
                          style={{ width: `${Math.max(6, item.percentage)}%` }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                    No expense category distribution available for the current
                    selection.
                  </div>
                )}
              </div>
            </section>

          <section className="grid grid-cols-1 gap-x-16 gap-y-12 border-t border-slate-200 pt-20 md:grid-cols-3">
              <div className="space-y-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500/70">
                  Net Accumulation
                </p>
                <div className="flex items-baseline gap-2">
                  <span
                    className={`${headingFont.className} text-5xl text-slate-700`}
                  >
                    {formatCompactThousands(netAccumulation).replace("k", "")}
                  </span>
                  <span className="text-xl font-light italic text-slate-500">
                    k
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-500">
                  The total positive value identified across all active
                  repository streams.
                </p>
              </div>

              <div className="space-y-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500/70">
                  System Throughput
                </p>
                <div className="flex items-baseline gap-2">
                  <span
                    className={`${headingFont.className} text-5xl text-slate-700`}
                  >
                    {filteredThroughput}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-500">
                  Unique transaction nodes verified and aggregated in this
                  session view.
                </p>
              </div>

              <div className="space-y-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500/70">
                  Active Sources
                </p>
                <div className="flex items-baseline gap-2">
                  <span
                    className={`${headingFont.className} text-5xl text-slate-700`}
                  >
                    {String(selectedTablesCount).padStart(2, "0")}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-500">
                  Selected data tables currently contributing to the narrative
                  logic.
                </p>
              </div>
            </section>

          <section className="space-y-12">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h3
                  className={`${headingFont.className} text-3xl text-slate-700`}
                >
                  Detailed Repository Focus
                </h3>
                <button
                  type="button"
                  className="border-b border-transparent text-[10px] font-bold uppercase tracking-[0.24em] transition-all hover:border-slate-700"
                >
                  Expand All Insights
                </button>
              </div>

              <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
                {repositoryCards.length > 0 ? (
                  repositoryCards.map((table, index) => {
                    const sparkA = 35 - ((index + 1) % 4) * 4;
                    const sparkB = 24 + ((index + 2) % 5) * 3;
                    const sparkC = 30 - ((index + 3) % 4) * 3;
                    const sparkD = 10 + ((index + 1) % 6) * 2;
                    const sparkE = 15 + ((index + 2) % 5) * 3;
                    const sparkF = 5 + ((index + 3) % 5) * 2;

                    return (
                      <div
                        key={table.tableName}
                        className="group border-l border-slate-200 py-2 pl-8 transition-colors hover:border-slate-700"
                      >
                        <span
                          className={`${monoFont.className} text-[10px] text-slate-500/70`}
                        >
                          TABLE ID: {table.tableName}
                        </span>
                        <h4
                          className={`${headingFont.className} mb-4 mt-2 text-xl text-slate-700 transition-all group-hover:italic`}
                        >
                          {table.displayName || table.tableName}
                        </h4>
                        <div className="flex items-center gap-10">
                          <div>
                            <p
                              className={`${monoFont.className} text-2xl text-slate-700`}
                            >
                              {table.netValue >= 0 ? "+" : "-"}
                              {formatCurrency(Math.abs(table.netValue))}
                            </p>
                            <p className="mt-1 text-[10px] font-bold uppercase text-slate-500/50">
                              Net Flow
                            </p>
                          </div>
                          <div className="h-8 w-24">
                            <svg viewBox="0 0 100 40" className="h-full w-full">
                              <path
                                d={`M0 ${sparkA} L20 ${sparkB} L40 ${sparkC} L60 ${sparkD} L80 ${sparkE} L100 ${sparkF}`}
                                fill="none"
                                stroke="#334155"
                                strokeOpacity="0.45"
                                strokeWidth="1.5"
                              />
                            </svg>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="col-span-full border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                    Select one or more tables to see repository insights.
                  </div>
                )}
              </div>
            </section>

          <section className="space-y-12">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-8">
                <div className="space-y-1">
                  <h3
                    className={`${headingFont.className} text-3xl text-slate-700`}
                  >
                    Detailed Expenses
                  </h3>
                  <p className="text-sm text-slate-500">
                    A granular audit of ledger activities for the current view
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    className="text-slate-500 transition-colors hover:text-slate-700"
                    aria-label="Filter"
                  >
                    <Search size={18} />
                  </button>
                  <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-slate-500/70">
                    {detailedRows.length} Transactions
                  </div>
                </div>
              </div>

              <div className="w-full overflow-x-auto no-scrollbar">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-[10px] font-bold uppercase tracking-[0.24em] text-slate-500/70">
                      <th className="px-4 py-6 first:pl-0">Date</th>
                      <th className="px-4 py-6">Description</th>
                      <th className="px-4 py-6 text-right">Amount</th>
                      <th className="px-4 py-6 text-right">Balance</th>
                      <th className="px-4 py-6">Category</th>
                      <th className="px-4 py-6">Responsible</th>
                      <th className="px-4 py-6">Bank</th>
                      <th className="px-4 py-6 last:pr-0">Comment</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {detailedRows.length > 0 ? (
                      detailedRows.map((row: Transaction) => (
                        <tr
                          key={String(row.id)}
                          className="group border-b border-slate-200/60 transition-colors hover:bg-stone-50"
                        >
                          <td
                            className={`${monoFont.className} whitespace-nowrap px-4 py-5 text-xs first:pl-0`}
                          >
                            {formatDateDot(row.Date)}
                          </td>
                          <td
                            className={`${headingFont.className} px-4 py-5 text-slate-700 transition-all group-hover:italic`}
                          >
                            {row.Description || "N/A"}
                          </td>
                          <td
                            className={`${monoFont.className} whitespace-nowrap px-4 py-5 text-right font-bold text-slate-700`}
                          >
                            {(row.Amount || 0) >= 0 ? "+" : "-"}
                            {formatCurrency(Math.abs(row.Amount || 0))}
                          </td>
                          <td
                            className={`${monoFont.className} whitespace-nowrap px-4 py-5 text-right text-slate-500/80`}
                          >
                            {row.Balance !== null && row.Balance !== undefined
                              ? formatCurrency(row.Balance)
                              : "N/A"}
                          </td>
                          <td className="px-4 py-5 text-[10px] font-bold uppercase tracking-[0.16em]">
                            {(row.Category || "Uncategorized").slice(0, 22)}
                          </td>
                          <td className="px-4 py-5 italic text-slate-500">
                            {row.Responsible || "N/A"}
                          </td>
                          <td
                            className={`${monoFont.className} px-4 py-5 text-xs text-slate-500`}
                          >
                            {row.Bank || "N/A"}
                          </td>
                          <td className="px-4 py-5 text-xs text-slate-500/70 last:pr-0">
                            {row.Comment || "-"}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={8}
                          className="px-0 py-8 text-center text-sm text-slate-500"
                        >
                          No transaction records for the active table selection.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                <div className="flex justify-center py-10">
                  <button
                    type="button"
                    className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-slate-500/60 transition-colors hover:text-slate-700"
                  >
                    Load More Entries
                    <span aria-hidden="true">▾</span>
                  </button>
                </div>
              </div>
            </section>

          <footer className="flex flex-col justify-between gap-8 border-t border-slate-200 pb-32 pt-20 md:flex-row">
              <div className="max-w-xs space-y-4">
                <h1
                  className={`${headingFont.className} text-xl font-bold tracking-tight text-slate-700`}
                >
                  FINKER
                </h1>
                <p className="text-xs italic leading-relaxed text-slate-500">
                  A creative analytical tool for the discerning financier. Built
                  on the principles of editorial clarity and data kineticism.
                </p>
              </div>

              <div className="flex gap-16 text-[10px] font-bold uppercase tracking-[0.24em] text-slate-500/70">
                <div className="flex flex-col gap-3">
                  <Link
                    href="#"
                    className="transition-colors hover:text-slate-700"
                  >
                    Journal Index
                  </Link>
                  <Link
                    href="#"
                    className="transition-colors hover:text-slate-700"
                  >
                    Ledger Export
                  </Link>
                </div>
                <div className="flex flex-col gap-3">
                  <Link
                    href="#"
                    className="transition-colors hover:text-slate-700"
                  >
                    Methodology
                  </Link>
                  <Link
                    href="#"
                    className="transition-colors hover:text-slate-700"
                  >
                    System Status
                  </Link>
                </div>
              </div>
          </footer>
        </div>
      </main>

      <aside
        className={`sidebar-drawer fixed right-0 top-0 z-[60] flex h-full w-[400px] flex-col border-l border-slate-200 bg-white shadow-[0_0_80px_rgba(0,0,0,0.05)] ${
          showSidebar ? "" : "sidebar-hidden"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-10 py-12">
          <div className="space-y-1">
            <h2 className={`${headingFont.className} text-2xl text-slate-700`}>
              Data Sources
            </h2>
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-slate-500/60">
              Configure Active Repositories
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSidebar(false)}
            className="text-slate-500 transition-colors hover:text-slate-700"
            aria-label="Close data sources"
          >
            <X size={18} />
          </button>
        </div>

        <div className="no-scrollbar flex-1 space-y-10 overflow-y-auto px-10 py-10">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-slate-700">
                Selected Tables
              </h3>
              <span className={`${monoFont.className} text-[10px] text-slate-500/60`}>
                {selectedTables.length} selected
              </span>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-9 flex-1 border-slate-300 bg-white text-[10px] uppercase tracking-[0.2em]"
                onClick={selectAllTables}
              >
                Select all
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-9 flex-1 border-slate-300 bg-white text-[10px] uppercase tracking-[0.2em]"
                onClick={deselectAllTables}
              >
                Clear
              </Button>
            </div>

            <Button
              onClick={handleRefresh}
              variant="outline"
              size="sm"
              className="h-9 w-full border-slate-300 bg-white text-[10px] uppercase tracking-[0.2em]"
            >
              <RefreshCcw size={13} className="mr-2" />
              {transactionsLoading ? "Refreshing..." : "Refresh data"}
            </Button>
          </div>

          <div className="space-y-6">
            {groupedTables.map(([groupKey, groupTables]) => (
              <div key={groupKey} className="space-y-1">
                <div className="flex items-end justify-between border-b border-slate-100 pb-3">
                  <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-slate-700">
                    {groupKey} family
                  </h4>
                  <span className={`${monoFont.className} text-[10px] text-slate-500/60`}>
                    {
                      groupTables.filter((table) =>
                        selectedTables.includes(table.name),
                      ).length
                    }{" "}
                    selected
                  </span>
                </div>

                {groupTables.map((table) => {
                  const selected = selectedTables.includes(table.name);

                  return (
                    <label
                      key={table.name}
                      className={`group flex cursor-pointer items-center justify-between rounded-lg px-4 py-3 transition-colors ${
                        selected ? "bg-stone-100" : "hover:bg-stone-50"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleTableSelection(table.name)}
                          className="h-4 w-4 rounded-none border-slate-300 text-slate-700 focus:ring-0"
                        />
                        <div className="min-w-0">
                          <p
                            className={`${monoFont.className} truncate text-sm ${
                              selected
                                ? "font-bold italic text-slate-700"
                                : "font-normal text-slate-500"
                            }`}
                          >
                            {table.name}
                          </p>
                          <p className="text-[10px] text-slate-500/60">
                            {table.transactionCount ?? 0} rows
                          </p>
                        </div>
                      </div>
                      <span className="text-sm text-slate-400 transition-opacity group-hover:opacity-100 md:opacity-0">
                        {selected ? "✓" : "→"}
                      </span>
                    </label>
                  );
                })}
              </div>
            ))}

            {tables.length === 0 && (
              <div className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
                No tables discovered for this account.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 border-t border-slate-100 bg-[#f8fafc]/60 p-10">
          <button
            type="button"
            className="w-full bg-slate-700 py-4 text-[10px] font-bold uppercase tracking-[0.3em] text-white transition-colors hover:bg-slate-800"
            onClick={handleRefresh}
          >
            Update Narrative
          </button>
          <button
            type="button"
            className="w-full border border-slate-300 py-4 text-[10px] font-bold uppercase tracking-[0.3em] text-slate-700 transition-colors hover:bg-white"
          >
            Export View
          </button>
        </div>
      </aside>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }

        .sidebar-drawer {
          transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .sidebar-hidden {
          transform: translateX(100%);
        }

        .line-glow {
          filter: drop-shadow(0px 4px 4px rgba(51, 65, 85, 0.1));
        }
      `}</style>
    </div>
  );
}
