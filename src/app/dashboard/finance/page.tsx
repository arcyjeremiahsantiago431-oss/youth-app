"use client";

import { useMemo, useState } from "react";
import AppShell from "@/components/dashboard/app-shell";
import { useMinistryEvents } from "@/context/ministry-events-context";
import { formatLongDate, formatLongDateTime } from "@/lib/format-date";
import { fieldControlClass } from "@/lib/form-field-styles";
import { RequiredStar } from "@/components/form/required-star";

type PeriodKey = "day" | "week" | "month" | "year";
type ActivityType = "Fellowship" | "Huddle" | "Party";
type FinanceMainTab = "entry" | "reports";
type ListSubTab = "donations" | "expenses";

type DonationRow = {
  id: string;
  donorName: string;
  amount: number;
  activity: ActivityType;
  donatedOn: string;
  linkedEventId: string;
  recordedAt: string;
  lastEditedAt: string;
  lastEditedBy: string;
};

type ExpenseRow = {
  id: string;
  item: string;
  category: string;
  amount: number;
  activity: ActivityType;
  spentOn: string;
  linkedEventId: string;
  recordedAt: string;
  lastEditedAt: string;
  lastEditedBy: string;
};

const todayDateString = () => new Date().toISOString().split("T")[0];
const activityOptions: ActivityType[] = ["Fellowship", "Huddle", "Party"];
const expenseCategories = [
  "Food",
  "Transport",
  "Materials",
  "Utilities",
  "Other",
] as const;

const getDateRangeForPeriod = (period: PeriodKey, now: Date) => {
  const start = new Date(now);
  const end = new Date(now);

  if (period === "day") {
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  if (period === "week") {
    const dayIndex = start.getDay();
    const diffToMonday = dayIndex === 0 ? -6 : 1 - dayIndex;
    start.setDate(start.getDate() + diffToMonday);
    start.setHours(0, 0, 0, 0);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  if (period === "month") {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    end.setMonth(start.getMonth() + 1, 0);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  start.setMonth(0, 1);
  start.setHours(0, 0, 0, 0);
  end.setMonth(11, 31);
  end.setHours(23, 59, 59, 999);
  return { start, end };
};

export default function FinancePage() {
  const { sortedEvents } = useMinistryEvents();
  const [mainTab, setMainTab] = useState<FinanceMainTab>("entry");
  const [listSubTab, setListSubTab] = useState<ListSubTab>("donations");
  const [listEventFilter, setListEventFilter] = useState<string>("");
  const [leaderName, setLeaderName] = useState<string>("");

  const [donorNameInput, setDonorNameInput] = useState<string>("");
  const [donationDateInput, setDonationDateInput] = useState<string>(
    todayDateString(),
  );
  const [donationActivityInput, setDonationActivityInput] =
    useState<ActivityType>("Fellowship");
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodKey>("month");
  const [donationInput, setDonationInput] = useState<string>("");
  const [donations, setDonations] = useState<DonationRow[]>([]);
  const [newItem, setNewItem] = useState<string>("");
  const [newCategory, setNewCategory] = useState<string>("Food");
  const [newAmount, setNewAmount] = useState<string>("");
  const [expenseDateInput, setExpenseDateInput] = useState<string>(
    todayDateString(),
  );
  const [expenseActivityInput, setExpenseActivityInput] =
    useState<ActivityType>("Fellowship");
  const [donationLinkedEventId, setDonationLinkedEventId] = useState<string>("");
  const [expenseLinkedEventId, setExpenseLinkedEventId] = useState<string>("");
  const [expenses, setExpenses] = useState<ExpenseRow[]>([]);

  const [editingDonationId, setEditingDonationId] = useState<string | null>(null);
  const [donationEditDraft, setDonationEditDraft] = useState<{
    donorName: string;
    amount: string;
    donatedOn: string;
    activity: ActivityType;
    linkedEventId: string;
  } | null>(null);

  const [donationDonorInvalid, setDonationDonorInvalid] = useState(false);
  const [donationAmountInvalid, setDonationAmountInvalid] = useState(false);
  const [expenseItemInvalid, setExpenseItemInvalid] = useState(false);
  const [expenseAmountInvalid, setExpenseAmountInvalid] = useState(false);
  const [donationEditDonorInvalid, setDonationEditDonorInvalid] = useState(false);
  const [donationEditAmountInvalid, setDonationEditAmountInvalid] = useState(false);
  const [expenseEditItemInvalid, setExpenseEditItemInvalid] = useState(false);
  const [expenseEditAmountInvalid, setExpenseEditAmountInvalid] = useState(false);

  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [expenseEditDraft, setExpenseEditDraft] = useState<{
    item: string;
    category: string;
    amount: string;
    spentOn: string;
    activity: ActivityType;
    linkedEventId: string;
  } | null>(null);

  const editorStamp = () => leaderName.trim() || "Unnamed leader";

  const resolveEventLabel = (id: string) => {
    if (!id) return "";
    const ev = sortedEvents.find((e) => e.id === id);
    return ev ? `${ev.name} (${formatLongDate(ev.date)})` : "Removed event";
  };

  const listFilteredDonations = useMemo(() => {
    if (!listEventFilter) return donations;
    return donations.filter((d) => d.linkedEventId === listEventFilter);
  }, [donations, listEventFilter]);

  const listFilteredExpenses = useMemo(() => {
    if (!listEventFilter) return expenses;
    return expenses.filter((d) => d.linkedEventId === listEventFilter);
  }, [expenses, listEventFilter]);

  const activeRange = useMemo(
    () => getDateRangeForPeriod(selectedPeriod, new Date()),
    [selectedPeriod],
  );
  const filteredExpenses = useMemo(
    () =>
      expenses.filter((row) => {
        const transactionDate = new Date(`${row.spentOn}T00:00:00`);
        return (
          transactionDate >= activeRange.start && transactionDate <= activeRange.end
        );
      }),
    [activeRange.end, activeRange.start, expenses],
  );
  const filteredDonations = useMemo(
    () =>
      donations.filter((row) => {
        const transactionDate = new Date(`${row.donatedOn}T00:00:00`);
        return (
          transactionDate >= activeRange.start && transactionDate <= activeRange.end
        );
      }),
    [activeRange.end, activeRange.start, donations],
  );

  const totalExpenses = useMemo(
    () => filteredExpenses.reduce((sum, row) => sum + row.amount, 0),
    [filteredExpenses],
  );
  const totalDonations = useMemo(
    () => filteredDonations.reduce((sum, row) => sum + row.amount, 0),
    [filteredDonations],
  );
  const remainingBalance = totalDonations - totalExpenses;
  const donationCoverageRate =
    totalExpenses > 0 ? Math.min((totalDonations / totalExpenses) * 100, 100) : 0;
  const savingsRate =
    totalDonations > 0 ? Math.max((remainingBalance / totalDonations) * 100, 0) : 0;
  const expenseCategoryBreakdown = useMemo(() => {
    const grouped = filteredExpenses.reduce<Record<string, number>>((acc, row) => {
      acc[row.category] = (acc[row.category] ?? 0) + row.amount;
      return acc;
    }, {});
    return Object.entries(grouped)
      .map(([category, amount]) => ({
        category,
        amount,
        rate: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [filteredExpenses, totalExpenses]);

  const activityOverview = useMemo(() => {
    return activityOptions.map((activity) => {
      const donationTotal = filteredDonations
        .filter((row) => row.activity === activity)
        .reduce((sum, row) => sum + row.amount, 0);
      const expenseTotal = filteredExpenses
        .filter((row) => row.activity === activity)
        .reduce((sum, row) => sum + row.amount, 0);
      const donationCount = filteredDonations.filter(
        (row) => row.activity === activity,
      ).length;
      const expenseCount = filteredExpenses.filter(
        (row) => row.activity === activity,
      ).length;
      return {
        activity,
        donationTotal,
        expenseTotal,
        net: donationTotal - expenseTotal,
        donationCount,
        expenseCount,
      };
    });
  }, [filteredDonations, filteredExpenses]);

  const maxActivitySpend = useMemo(
    () => Math.max(...activityOverview.map((row) => row.expenseTotal), 1),
    [activityOverview],
  );

  const formatCurrency = (value: number) =>
    `PHP ${value.toLocaleString("en-PH", { maximumFractionDigits: 0 })}`;

  const addDonation = () => {
    const parsed = Number(donationInput);
    const trimmedDonorName = donorNameInput.trim();
    const donorBad = !trimmedDonorName;
    const amountBad = Number.isNaN(parsed) || parsed <= 0;
    if (donorBad || amountBad) {
      setDonationDonorInvalid(donorBad);
      setDonationAmountInvalid(amountBad);
      return;
    }
    setDonationDonorInvalid(false);
    setDonationAmountInvalid(false);
    const now = new Date().toISOString();
    const by = editorStamp();
    setDonations((current) => [
      {
        id: `donation-${Date.now()}`,
        donorName: trimmedDonorName,
        amount: parsed,
        activity: donationActivityInput,
        donatedOn: donationDateInput || todayDateString(),
        linkedEventId: donationLinkedEventId,
        recordedAt: now,
        lastEditedAt: now,
        lastEditedBy: by,
      },
      ...current,
    ]);
    setDonorNameInput("");
    setDonationInput("");
    setDonationDateInput(todayDateString());
    setDonationActivityInput("Fellowship");
    setDonationLinkedEventId("");
  };

  const addExpense = () => {
    const parsed = Number(newAmount);
    const trimmedItem = newItem.trim();
    const itemBad = !trimmedItem;
    const amountBad = Number.isNaN(parsed) || parsed <= 0;
    if (itemBad || amountBad) {
      setExpenseItemInvalid(itemBad);
      setExpenseAmountInvalid(amountBad);
      return;
    }
    setExpenseItemInvalid(false);
    setExpenseAmountInvalid(false);

    const now = new Date().toISOString();
    const by = editorStamp();
    const row: ExpenseRow = {
      id: `expense-${Date.now()}`,
      item: trimmedItem,
      category: newCategory,
      amount: parsed,
      activity: expenseActivityInput,
      spentOn: expenseDateInput || todayDateString(),
      linkedEventId: expenseLinkedEventId,
      recordedAt: now,
      lastEditedAt: now,
      lastEditedBy: by,
    };

    setExpenses((current) => [row, ...current]);
    setNewItem("");
    setNewAmount("");
    setExpenseDateInput(todayDateString());
    setExpenseActivityInput("Fellowship");
    setExpenseLinkedEventId("");
  };

  const startEditDonation = (row: DonationRow) => {
    setDonationEditDonorInvalid(false);
    setDonationEditAmountInvalid(false);
    setEditingDonationId(row.id);
    setDonationEditDraft({
      donorName: row.donorName,
      amount: String(row.amount),
      donatedOn: row.donatedOn,
      activity: row.activity,
      linkedEventId: row.linkedEventId ?? "",
    });
  };

  const cancelEditDonation = () => {
    setEditingDonationId(null);
    setDonationEditDraft(null);
    setDonationEditDonorInvalid(false);
    setDonationEditAmountInvalid(false);
  };

  const saveDonationEdit = () => {
    if (!editingDonationId || !donationEditDraft) return;
    const amount = Number(donationEditDraft.amount);
    const name = donationEditDraft.donorName.trim();
    const donorBad = !name;
    const amountBad = Number.isNaN(amount) || amount <= 0;
    if (donorBad || amountBad) {
      setDonationEditDonorInvalid(donorBad);
      setDonationEditAmountInvalid(amountBad);
      return;
    }
    setDonationEditDonorInvalid(false);
    setDonationEditAmountInvalid(false);
    const now = new Date().toISOString();
    const by = editorStamp();
    setDonations((current) =>
      current.map((row) =>
        row.id === editingDonationId
          ? {
              ...row,
              donorName: name,
              amount,
              donatedOn: donationEditDraft.donatedOn,
              activity: donationEditDraft.activity,
              linkedEventId: donationEditDraft.linkedEventId,
              lastEditedAt: now,
              lastEditedBy: by,
            }
          : row,
      ),
    );
    cancelEditDonation();
  };

  const deleteDonation = (id: string) => {
    if (!window.confirm("Delete this donation record?")) return;
    setDonations((current) => current.filter((row) => row.id !== id));
    if (editingDonationId === id) cancelEditDonation();
  };

  const startEditExpense = (row: ExpenseRow) => {
    setExpenseEditItemInvalid(false);
    setExpenseEditAmountInvalid(false);
    setEditingExpenseId(row.id);
    setExpenseEditDraft({
      item: row.item,
      category: row.category,
      amount: String(row.amount),
      spentOn: row.spentOn,
      activity: row.activity,
      linkedEventId: row.linkedEventId ?? "",
    });
  };

  const cancelEditExpense = () => {
    setEditingExpenseId(null);
    setExpenseEditDraft(null);
    setExpenseEditItemInvalid(false);
    setExpenseEditAmountInvalid(false);
  };

  const saveExpenseEdit = () => {
    if (!editingExpenseId || !expenseEditDraft) return;
    const amount = Number(expenseEditDraft.amount);
    const item = expenseEditDraft.item.trim();
    const itemBad = !item;
    const amountBad = Number.isNaN(amount) || amount <= 0;
    if (itemBad || amountBad) {
      setExpenseEditItemInvalid(itemBad);
      setExpenseEditAmountInvalid(amountBad);
      return;
    }
    setExpenseEditItemInvalid(false);
    setExpenseEditAmountInvalid(false);
    const now = new Date().toISOString();
    const by = editorStamp();
    setExpenses((current) =>
      current.map((row) =>
        row.id === editingExpenseId
          ? {
              ...row,
              item,
              category: expenseEditDraft.category,
              amount,
              spentOn: expenseEditDraft.spentOn,
              activity: expenseEditDraft.activity,
              linkedEventId: expenseEditDraft.linkedEventId,
              lastEditedAt: now,
              lastEditedBy: by,
            }
          : row,
      ),
    );
    cancelEditExpense();
  };

  const deleteExpense = (id: string) => {
    if (!window.confirm("Delete this expense record?")) return;
    setExpenses((current) => current.filter((row) => row.id !== id));
    if (editingExpenseId === id) cancelEditExpense();
  };

  const tabButtonClass = (active: boolean) =>
    `h-10 rounded-lg px-4 text-sm font-medium transition ${
      active
        ? "bg-brand-blue text-white"
        : "border border-slate-300 bg-white text-slate-700 hover:border-brand-blue hover:text-brand-blue"
    }`;

  return (
    <AppShell
      title="Finance"
      subtitle="Track donations and expenses by activity, date range, and optional links to shared ministry events."
    >
      <section className="glass-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Overview Range</h2>
            <p className="text-sm text-slate-500">
              Totals and charts use entries whose dates fall in this range.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["day", "week", "month", "year"] as PeriodKey[]).map((period) => {
              const active = selectedPeriod === period;
              return (
                <button
                  key={period}
                  type="button"
                  onClick={() => setSelectedPeriod(period)}
                  className={`h-9 rounded-lg px-3 text-sm font-medium capitalize transition ${
                    active
                      ? "bg-brand-blue text-white"
                      : "border border-slate-300 bg-white text-slate-700 hover:border-brand-blue hover:text-brand-blue"
                  }`}
                >
                  {period}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMainTab("entry")}
          className={tabButtonClass(mainTab === "entry")}
        >
          Add records
        </button>
        <button
          type="button"
          onClick={() => setMainTab("reports")}
          className={tabButtonClass(mainTab === "reports")}
        >
          Overview and lists
        </button>
      </div>

      {mainTab === "entry" ? (
        <>
          <section className="grid gap-4 sm:grid-cols-3">
            <article className="glass-card p-4 sm:p-5">
              <p className="text-sm text-slate-500">Donations</p>
              <p className="mt-2 text-2xl font-semibold text-emerald-700">
                {formatCurrency(totalDonations)}
              </p>
            </article>
            <article className="glass-card p-4 sm:p-5">
              <p className="text-sm text-slate-500">Expenses</p>
              <p className="mt-2 text-2xl font-semibold text-brand-maroon">
                {formatCurrency(totalExpenses)}
              </p>
            </article>
            <article className="glass-card p-4 sm:p-5">
              <p className="text-sm text-slate-500">Remaining Balance</p>
              <p
                className={`mt-2 text-2xl font-semibold ${
                  remainingBalance >= 0 ? "text-emerald-700" : "text-rose-700"
                }`}
              >
                {formatCurrency(remainingBalance)}
              </p>
            </article>
          </section>

          <section className="glass-card p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">Leader name</h2>
            <p className="mt-1 text-sm text-slate-500">
              Used when creating or editing records (shown as &quot;Last edited
              by&quot;).
            </p>
            <label className="mt-3 block max-w-md space-y-1">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Your name
              </span>
              <input
                type="text"
                value={leaderName}
                onChange={(event) => setLeaderName(event.target.value)}
                className={fieldControlClass(false)}
                placeholder="e.g. Pastor Ana"
              />
            </label>
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <article className="glass-card p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-slate-900">Add Donation</h2>
              <p className="mt-1 text-sm text-slate-500">
                Record ministry donations with donor name, date, and activity type.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="space-y-1 sm:col-span-2">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Donor Name
                    <RequiredStar />
                  </span>
                  <input
                    type="text"
                    value={donorNameInput}
                    onChange={(event) => {
                      setDonorNameInput(event.target.value);
                      if (donationDonorInvalid && event.target.value.trim())
                        setDonationDonorInvalid(false);
                    }}
                    aria-invalid={donationDonorInvalid}
                    aria-describedby={
                      donationDonorInvalid ? "finance-donation-donor-error" : undefined
                    }
                    className={fieldControlClass(donationDonorInvalid)}
                    placeholder="Enter donor name"
                  />
                  {donationDonorInvalid ? (
                    <span id="finance-donation-donor-error" className="text-xs text-rose-600">
                      Donor name is required.
                    </span>
                  ) : null}
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Donation Amount
                    <RequiredStar />
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={donationInput}
                    onChange={(event) => {
                      setDonationInput(event.target.value);
                      const n = Number(event.target.value);
                      if (donationAmountInvalid && !Number.isNaN(n) && n > 0)
                        setDonationAmountInvalid(false);
                    }}
                    aria-invalid={donationAmountInvalid}
                    aria-describedby={
                      donationAmountInvalid ? "finance-donation-amount-error" : undefined
                    }
                    className={fieldControlClass(donationAmountInvalid)}
                    placeholder="Enter donation amount"
                  />
                  {donationAmountInvalid ? (
                    <span id="finance-donation-amount-error" className="text-xs text-rose-600">
                      Enter an amount greater than zero.
                    </span>
                  ) : null}
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Donated On
                  </span>
                  <input
                    type="date"
                    value={donationDateInput}
                    onChange={(event) => setDonationDateInput(event.target.value)}
                    className={fieldControlClass(false)}
                  />
                </label>
                <label className="space-y-1 sm:col-span-2">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Activity
                  </span>
                  <select
                    value={donationActivityInput}
                    onChange={(event) =>
                      setDonationActivityInput(event.target.value as ActivityType)
                    }
                    className={fieldControlClass(false)}
                  >
                    {activityOptions.map((activity) => (
                      <option key={activity}>{activity}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 sm:col-span-2">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Link to event (optional)
                  </span>
                  <select
                    value={donationLinkedEventId}
                    onChange={(event) => setDonationLinkedEventId(event.target.value)}
                    className={fieldControlClass(false)}
                  >
                    <option value="">No specific event</option>
                    {sortedEvents.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.name} — {formatLongDate(ev.date)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="mt-3">
                <button
                  type="button"
                  onClick={addDonation}
                  className="h-11 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition hover:border-brand-blue hover:text-brand-blue"
                >
                  Add donation
                </button>
              </div>
            </article>

            <article className="glass-card p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-slate-900">
                Record Product or Expense
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Add each purchased product with date and activity for transparency.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="space-y-1 sm:col-span-2">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Product / Expense Item
                    <RequiredStar />
                  </span>
                  <input
                    type="text"
                    value={newItem}
                    onChange={(event) => {
                      setNewItem(event.target.value);
                      if (expenseItemInvalid && event.target.value.trim())
                        setExpenseItemInvalid(false);
                    }}
                    aria-invalid={expenseItemInvalid}
                    aria-describedby={
                      expenseItemInvalid ? "finance-expense-item-error" : undefined
                    }
                    className={fieldControlClass(expenseItemInvalid)}
                    placeholder="Enter item"
                  />
                  {expenseItemInvalid ? (
                    <span id="finance-expense-item-error" className="text-xs text-rose-600">
                      Describe the expense before saving.
                    </span>
                  ) : null}
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Category
                  </span>
                  <select
                    value={newCategory}
                    onChange={(event) => setNewCategory(event.target.value)}
                    className={fieldControlClass(false)}
                  >
                    {expenseCategories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Amount
                    <RequiredStar />
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={newAmount}
                    onChange={(event) => {
                      setNewAmount(event.target.value);
                      const n = Number(event.target.value);
                      if (expenseAmountInvalid && !Number.isNaN(n) && n > 0)
                        setExpenseAmountInvalid(false);
                    }}
                    aria-invalid={expenseAmountInvalid}
                    aria-describedby={
                      expenseAmountInvalid ? "finance-expense-amount-error" : undefined
                    }
                    className={fieldControlClass(expenseAmountInvalid)}
                    placeholder="Enter amount"
                  />
                  {expenseAmountInvalid ? (
                    <span id="finance-expense-amount-error" className="text-xs text-rose-600">
                      Enter an amount greater than zero.
                    </span>
                  ) : null}
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Spent On
                  </span>
                  <input
                    type="date"
                    value={expenseDateInput}
                    onChange={(event) => setExpenseDateInput(event.target.value)}
                    className={fieldControlClass(false)}
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Activity
                  </span>
                  <select
                    value={expenseActivityInput}
                    onChange={(event) =>
                      setExpenseActivityInput(event.target.value as ActivityType)
                    }
                    className={fieldControlClass(false)}
                  >
                    {activityOptions.map((activity) => (
                      <option key={activity}>{activity}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 sm:col-span-2">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Link to event (optional)
                  </span>
                  <select
                    value={expenseLinkedEventId}
                    onChange={(event) => setExpenseLinkedEventId(event.target.value)}
                    className={fieldControlClass(false)}
                  >
                    <option value="">No specific event</option>
                    {sortedEvents.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.name} — {formatLongDate(ev.date)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="mt-3">
                <button
                  type="button"
                  onClick={addExpense}
                  className="h-11 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition hover:bg-brand-blue"
                >
                  Add expense
                </button>
              </div>
            </article>
          </section>
        </>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-3">
            <article className="glass-card p-4 sm:p-5">
              <p className="text-sm text-slate-500">Donations</p>
              <p className="mt-2 text-2xl font-semibold text-emerald-700">
                {formatCurrency(totalDonations)}
              </p>
            </article>
            <article className="glass-card p-4 sm:p-5">
              <p className="text-sm text-slate-500">Expenses</p>
              <p className="mt-2 text-2xl font-semibold text-brand-maroon">
                {formatCurrency(totalExpenses)}
              </p>
            </article>
            <article className="glass-card p-4 sm:p-5">
              <p className="text-sm text-slate-500">Remaining Balance</p>
              <p
                className={`mt-2 text-2xl font-semibold ${
                  remainingBalance >= 0 ? "text-emerald-700" : "text-rose-700"
                }`}
              >
                {formatCurrency(remainingBalance)}
              </p>
            </article>
          </section>

          <section className="glass-card p-5 sm:p-6">
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-slate-900">Activity overview</h2>
              <p className="mt-1 text-sm text-slate-500">
                Fellowship, Huddle, and Party totals for this {selectedPeriod}.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {activityOverview.map((row) => {
                const accent =
                  row.activity === "Fellowship"
                    ? "border-brand-blue/40 bg-brand-blue/5"
                    : row.activity === "Huddle"
                      ? "border-brand-maroon/40 bg-brand-maroon/5"
                      : "border-brand-yellow/50 bg-brand-yellow/10";
                const expenseBar =
                  maxActivitySpend > 0
                    ? (row.expenseTotal / maxActivitySpend) * 100
                    : 0;
                return (
                  <article
                    key={row.activity}
                    className={`rounded-xl2 border p-4 sm:p-5 ${accent}`}
                  >
                    <p className="text-sm font-semibold text-slate-900">{row.activity}</p>
                    <dl className="mt-3 space-y-2 text-sm">
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Donations</dt>
                        <dd className="font-medium text-emerald-700">
                          {formatCurrency(row.donationTotal)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Expenses</dt>
                        <dd className="font-medium text-brand-maroon">
                          {formatCurrency(row.expenseTotal)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 border-t border-slate-200/80 pt-2">
                        <dt className="text-slate-600">Net</dt>
                        <dd
                          className={`font-semibold ${
                            row.net >= 0 ? "text-emerald-700" : "text-rose-700"
                          }`}
                        >
                          {formatCurrency(row.net)}
                        </dd>
                      </div>
                    </dl>
                    <p className="mt-2 text-xs text-slate-500">
                      {row.donationCount} donation(s) · {row.expenseCount} expense(s)
                    </p>
                    <div className="mt-3">
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                        Expense share (vs other activities)
                      </p>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/80">
                        <div
                          className="h-full rounded-full bg-brand-maroon transition-all"
                          style={{ width: `${expenseBar}%` }}
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="glass-card p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">Finance Tracker</h2>
            <p className="mt-1 text-sm text-slate-500">
              Visual overview for this {selectedPeriod} (donations vs expenses).
            </p>
            <div className="mt-5 grid gap-4 lg:grid-cols-3">
              <article className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-slate-700">Expense Load</p>
                  <p className="text-sm font-semibold text-brand-maroon">
                    {totalDonations > 0
                      ? `${Math.min((totalExpenses / totalDonations) * 100, 100).toFixed(0)}%`
                      : "0%"}
                  </p>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-brand-maroon transition-all"
                    style={{
                      width: `${
                        totalDonations > 0
                          ? Math.min((totalExpenses / totalDonations) * 100, 100)
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </article>
              <article className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-slate-700">Donation Coverage</p>
                  <p className="text-sm font-semibold text-emerald-700">
                    {donationCoverageRate.toFixed(0)}%
                  </p>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all"
                    style={{ width: `${donationCoverageRate}%` }}
                  />
                </div>
              </article>
              <article className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-slate-700">Savings Rate</p>
                  <p className="text-sm font-semibold text-brand-blue">
                    {savingsRate.toFixed(0)}%
                  </p>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-brand-blue transition-all"
                    style={{ width: `${savingsRate}%` }}
                  />
                </div>
              </article>
            </div>
            <div className="mt-5 space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
                Expense Categories
              </h3>
              {expenseCategoryBreakdown.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No expense data for this range yet.
                </p>
              ) : (
                expenseCategoryBreakdown.map((entry) => (
                  <article
                    key={entry.category}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-slate-800">{entry.category}</p>
                      <p className="text-sm font-semibold text-slate-700">
                        {formatCurrency(entry.amount)}
                      </p>
                    </div>
                    <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-brand-yellow transition-all"
                        style={{ width: `${entry.rate}%` }}
                      />
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>

          <section className="glass-card p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Records</h2>
                <p className="mt-1 text-sm text-slate-500">
                  All entries are listed here for edit or delete. Set your name on the
                  Add records tab before saving edits.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
              <button
                type="button"
                onClick={() => setListSubTab("donations")}
                className={tabButtonClass(listSubTab === "donations")}
              >
                Donations (
                {listEventFilter
                  ? `${listFilteredDonations.length} of ${donations.length}`
                  : listFilteredDonations.length}
                )
              </button>
              <button
                type="button"
                onClick={() => setListSubTab("expenses")}
                className={tabButtonClass(listSubTab === "expenses")}
              >
                Expenses (
                {listEventFilter
                  ? `${listFilteredExpenses.length} of ${expenses.length}`
                  : listFilteredExpenses.length}
                )
              </button>
            </div>
            <label className="mt-4 block max-w-md space-y-1">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Filter lists by event
              </span>
              <select
                value={listEventFilter}
                onChange={(event) => setListEventFilter(event.target.value)}
                className={fieldControlClass(false)}
              >
                <option value="">All events</option>
                {sortedEvents.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.name} — {formatLongDate(ev.date)}
                  </option>
                ))}
              </select>
            </label>

            {listSubTab === "donations" ? (
              <div className="mt-4 space-y-3">
                {donations.length === 0 ? (
                  <p className="text-sm text-slate-500">No donations yet.</p>
                ) : listFilteredDonations.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No donations match this event filter.
                  </p>
                ) : (
                  listFilteredDonations.map((row) => {
                    const isEditing = editingDonationId === row.id;
                    return (
                      <article
                        key={row.id}
                        className="rounded-xl border border-slate-200 bg-white p-4"
                      >
                        {isEditing && donationEditDraft ? (
                          <div className="space-y-3">
                            <div className="grid gap-3 sm:grid-cols-2">
                              <label className="space-y-1 sm:col-span-2">
                                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                  Donor Name
                                  <RequiredStar />
                                </span>
                                <input
                                  type="text"
                                  value={donationEditDraft.donorName}
                                  onChange={(event) => {
                                    setDonationEditDraft((d) =>
                                      d ? { ...d, donorName: event.target.value } : d,
                                    );
                                    if (donationEditDonorInvalid && event.target.value.trim())
                                      setDonationEditDonorInvalid(false);
                                  }}
                                  aria-invalid={donationEditDonorInvalid}
                                  aria-describedby={
                                    donationEditDonorInvalid
                                      ? "edit-donation-donor-error"
                                      : undefined
                                  }
                                  className={fieldControlClass(donationEditDonorInvalid)}
                                />
                                {donationEditDonorInvalid ? (
                                  <span id="edit-donation-donor-error" className="text-xs text-rose-600">
                                    Donor name is required.
                                  </span>
                                ) : null}
                              </label>
                              <label className="space-y-1">
                                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                  Amount
                                  <RequiredStar />
                                </span>
                                <input
                                  type="number"
                                  min="0"
                                  value={donationEditDraft.amount}
                                  onChange={(event) => {
                                    setDonationEditDraft((d) =>
                                      d ? { ...d, amount: event.target.value } : d,
                                    );
                                    const n = Number(event.target.value);
                                    if (
                                      donationEditAmountInvalid &&
                                      !Number.isNaN(n) &&
                                      n > 0
                                    )
                                      setDonationEditAmountInvalid(false);
                                  }}
                                  aria-invalid={donationEditAmountInvalid}
                                  aria-describedby={
                                    donationEditAmountInvalid
                                      ? "edit-donation-amount-error"
                                      : undefined
                                  }
                                  className={fieldControlClass(donationEditAmountInvalid)}
                                />
                                {donationEditAmountInvalid ? (
                                  <span id="edit-donation-amount-error" className="text-xs text-rose-600">
                                    Enter an amount greater than zero.
                                  </span>
                                ) : null}
                              </label>
                              <label className="space-y-1">
                                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                  Donated On
                                </span>
                                <input
                                  type="date"
                                  value={donationEditDraft.donatedOn}
                                  onChange={(event) =>
                                    setDonationEditDraft((d) =>
                                      d ? { ...d, donatedOn: event.target.value } : d,
                                    )
                                  }
                                  className={fieldControlClass(false)}
                                />
                              </label>
                              <label className="space-y-1 sm:col-span-2">
                                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                  Activity
                                </span>
                                <select
                                  value={donationEditDraft.activity}
                                  onChange={(event) =>
                                    setDonationEditDraft((d) =>
                                      d
                                        ? {
                                            ...d,
                                            activity: event.target
                                              .value as ActivityType,
                                          }
                                        : d,
                                    )
                                  }
                                  className={fieldControlClass(false)}
                                >
                                  {activityOptions.map((a) => (
                                    <option key={a}>{a}</option>
                                  ))}
                                </select>
                              </label>
                              <label className="space-y-1 sm:col-span-2">
                                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                  Linked event
                                </span>
                                <select
                                  value={donationEditDraft.linkedEventId}
                                  onChange={(event) =>
                                    setDonationEditDraft((d) =>
                                      d ? { ...d, linkedEventId: event.target.value } : d,
                                    )
                                  }
                                  className={fieldControlClass(false)}
                                >
                                  <option value="">No specific event</option>
                                  {sortedEvents.map((ev) => (
                                    <option key={ev.id} value={ev.id}>
                                      {ev.name} — {formatLongDate(ev.date)}
                                    </option>
                                  ))}
                                </select>
                              </label>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={saveDonationEdit}
                                className="h-10 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition hover:bg-brand-blue"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={cancelEditDonation}
                                className="h-10 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition hover:border-brand-maroon hover:text-brand-maroon"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <p className="font-medium text-slate-900">{row.donorName}</p>
                                <p className="text-sm text-emerald-700">
                                  {formatCurrency(row.amount)}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                  {row.activity} · donated {formatLongDate(row.donatedOn)}
                                </p>
                                {row.linkedEventId ? (
                                  <p className="mt-1 text-xs font-medium text-brand-blue">
                                    Event: {resolveEventLabel(row.linkedEventId)}
                                  </p>
                                ) : null}
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => startEditDonation(row)}
                                  className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition hover:border-brand-blue hover:text-brand-blue"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteDonation(row.id)}
                                  className="h-9 rounded-lg border border-rose-200 bg-rose-50 px-3 text-sm font-medium text-rose-800 transition hover:bg-rose-100"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                            <p className="mt-2 text-xs text-slate-500">
                              Recorded: {formatLongDateTime(row.recordedAt)}
                            </p>
                            <p className="text-xs text-slate-500">
                              Last edited: {formatLongDateTime(row.lastEditedAt)} · by{" "}
                              {row.lastEditedBy}
                            </p>
                          </>
                        )}
                      </article>
                    );
                  })
                )}
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {expenses.length === 0 ? (
                  <p className="text-sm text-slate-500">No expenses yet.</p>
                ) : listFilteredExpenses.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No expenses match this event filter.
                  </p>
                ) : (
                  listFilteredExpenses.map((row) => {
                    const isEditing = editingExpenseId === row.id;
                    return (
                      <article
                        key={row.id}
                        className="rounded-xl border border-slate-200 bg-white p-4"
                      >
                        {isEditing && expenseEditDraft ? (
                          <div className="space-y-3">
                            <div className="grid gap-3 sm:grid-cols-2">
                              <label className="space-y-1 sm:col-span-2">
                                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                  Product / Expense Item
                                  <RequiredStar />
                                </span>
                                <input
                                  type="text"
                                  value={expenseEditDraft.item}
                                  onChange={(event) => {
                                    setExpenseEditDraft((d) =>
                                      d ? { ...d, item: event.target.value } : d,
                                    );
                                    if (expenseEditItemInvalid && event.target.value.trim())
                                      setExpenseEditItemInvalid(false);
                                  }}
                                  aria-invalid={expenseEditItemInvalid}
                                  aria-describedby={
                                    expenseEditItemInvalid ? "edit-expense-item-error" : undefined
                                  }
                                  className={fieldControlClass(expenseEditItemInvalid)}
                                />
                                {expenseEditItemInvalid ? (
                                  <span id="edit-expense-item-error" className="text-xs text-rose-600">
                                    Describe the expense before saving.
                                  </span>
                                ) : null}
                              </label>
                              <label className="space-y-1">
                                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                  Category
                                </span>
                                <select
                                  value={expenseEditDraft.category}
                                  onChange={(event) =>
                                    setExpenseEditDraft((d) =>
                                      d ? { ...d, category: event.target.value } : d,
                                    )
                                  }
                                  className={fieldControlClass(false)}
                                >
                                  {expenseCategories.map((c) => (
                                    <option key={c}>{c}</option>
                                  ))}
                                </select>
                              </label>
                              <label className="space-y-1">
                                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                  Amount
                                  <RequiredStar />
                                </span>
                                <input
                                  type="number"
                                  min="0"
                                  value={expenseEditDraft.amount}
                                  onChange={(event) => {
                                    setExpenseEditDraft((d) =>
                                      d ? { ...d, amount: event.target.value } : d,
                                    );
                                    const n = Number(event.target.value);
                                    if (expenseEditAmountInvalid && !Number.isNaN(n) && n > 0)
                                      setExpenseEditAmountInvalid(false);
                                  }}
                                  aria-invalid={expenseEditAmountInvalid}
                                  aria-describedby={
                                    expenseEditAmountInvalid
                                      ? "edit-expense-amount-error"
                                      : undefined
                                  }
                                  className={fieldControlClass(expenseEditAmountInvalid)}
                                />
                                {expenseEditAmountInvalid ? (
                                  <span id="edit-expense-amount-error" className="text-xs text-rose-600">
                                    Enter an amount greater than zero.
                                  </span>
                                ) : null}
                              </label>
                              <label className="space-y-1">
                                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                  Spent On
                                </span>
                                <input
                                  type="date"
                                  value={expenseEditDraft.spentOn}
                                  onChange={(event) =>
                                    setExpenseEditDraft((d) =>
                                      d ? { ...d, spentOn: event.target.value } : d,
                                    )
                                  }
                                  className={fieldControlClass(false)}
                                />
                              </label>
                              <label className="space-y-1 sm:col-span-2">
                                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                  Activity
                                </span>
                                <select
                                  value={expenseEditDraft.activity}
                                  onChange={(event) =>
                                    setExpenseEditDraft((d) =>
                                      d
                                        ? {
                                            ...d,
                                            activity: event.target
                                              .value as ActivityType,
                                          }
                                        : d,
                                    )
                                  }
                                  className={fieldControlClass(false)}
                                >
                                  {activityOptions.map((a) => (
                                    <option key={a}>{a}</option>
                                  ))}
                                </select>
                              </label>
                              <label className="space-y-1 sm:col-span-2">
                                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                  Linked event
                                </span>
                                <select
                                  value={expenseEditDraft.linkedEventId}
                                  onChange={(event) =>
                                    setExpenseEditDraft((d) =>
                                      d ? { ...d, linkedEventId: event.target.value } : d,
                                    )
                                  }
                                  className={fieldControlClass(false)}
                                >
                                  <option value="">No specific event</option>
                                  {sortedEvents.map((ev) => (
                                    <option key={ev.id} value={ev.id}>
                                      {ev.name} — {formatLongDate(ev.date)}
                                    </option>
                                  ))}
                                </select>
                              </label>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={saveExpenseEdit}
                                className="h-10 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition hover:bg-brand-blue"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={cancelEditExpense}
                                className="h-10 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition hover:border-brand-maroon hover:text-brand-maroon"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <p className="font-medium text-slate-900">{row.item}</p>
                                <p className="text-sm text-brand-maroon">
                                  {formatCurrency(row.amount)}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                  {row.category} · {row.activity} · spent{" "}
                                  {formatLongDate(row.spentOn)}
                                </p>
                                {row.linkedEventId ? (
                                  <p className="mt-1 text-xs font-medium text-brand-blue">
                                    Event: {resolveEventLabel(row.linkedEventId)}
                                  </p>
                                ) : null}
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => startEditExpense(row)}
                                  className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition hover:border-brand-blue hover:text-brand-blue"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteExpense(row.id)}
                                  className="h-9 rounded-lg border border-rose-200 bg-rose-50 px-3 text-sm font-medium text-rose-800 transition hover:bg-rose-100"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                            <p className="mt-2 text-xs text-slate-500">
                              Recorded: {formatLongDateTime(row.recordedAt)}
                            </p>
                            <p className="text-xs text-slate-500">
                              Last edited: {formatLongDateTime(row.lastEditedAt)} · by{" "}
                              {row.lastEditedBy}
                            </p>
                          </>
                        )}
                      </article>
                    );
                  })
                )}
              </div>
            )}
          </section>
        </>
      )}
    </AppShell>
  );
}
