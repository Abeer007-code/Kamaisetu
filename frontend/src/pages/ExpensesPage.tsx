import { Edit3, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Button,
  Card,
  EmptyState,
  Input,
  LaneDivider,
  MoneyFigure,
  Select,
  StatusBadge,
  useToast,
} from "../components/ui";
import { useAuth } from "../context/AuthContext";
import type { TranslationKeys } from "../i18n/en";
import {
  createExpense,
  createSession,
  deleteExpense,
  deleteSession,
  fetchExpenses,
  fetchSessions,
  updateExpense,
  type ExpenseCategory,
  type ExpenseRecord,
  type SessionRecord,
} from "../lib/api";
import { formatDateIST, formatINR } from "../lib/format";

const TODAY_ISO = new Date().toISOString().slice(0, 10);

export function ExpensesPage({ t }: { t: TranslationKeys }) {
  const { accessToken } = useAuth();
  const { showToast } = useToast();

  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [category, setCategory] = useState<ExpenseCategory>("fuel");
  const [expenseDate, setExpenseDate] = useState(TODAY_ISO);
  const [amountRupees, setAmountRupees] = useState("");
  const [litres, setLitres] = useState("");
  const [notes, setNotes] = useState("");
  const [lastDeletedExp, setLastDeletedExp] = useState<ExpenseRecord | null>(null);

  // Work session state
  const [sessionDate, setSessionDate] = useState(TODAY_ISO);
  const [onlineHours, setOnlineHours] = useState("8");
  const [activeHours, setActiveHours] = useState("6.5");
  const [workKm, setWorkKm] = useState("80");

  const loadAll = useCallback(async () => {
    if (accessToken) {
      try {
        const [expRes, sesRes] = await Promise.all([
          fetchExpenses(accessToken),
          fetchSessions(accessToken),
        ]);
        setExpenses(expRes.records);
        setSessions(sesRes.records);
        return;
      } catch {
        // fallback to local
      }
    }
    try {
      const eLocal = localStorage.getItem("kamaisetu_expenses");
      const sLocal = localStorage.getItem("kamaisetu_sessions");
      if (eLocal) setExpenses(JSON.parse(eLocal) as ExpenseRecord[]);
      if (sLocal) setSessions(JSON.parse(sLocal) as SessionRecord[]);
    } catch {
      // ignore
    }
  }, [accessToken]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const saveLocalExp = (next: ExpenseRecord[]) => {
    setExpenses(next);
    try {
      localStorage.setItem("kamaisetu_expenses", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const saveLocalSes = (next: SessionRecord[]) => {
    setSessions(next);
    try {
      localStorage.setItem("kamaisetu_sessions", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleExpenseSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const amountPaise = Math.round((Number(amountRupees) || 0) * 100);
    if (amountPaise <= 0) {
      showToast("Enter a positive amount.", "error");
      return;
    }

    try {
      if (editingId) {
        if (accessToken) {
          const res = await updateExpense(accessToken, editingId, {
            expense_date: expenseDate,
            category,
            amount_paise: amountPaise,
            litres: category === "fuel" ? Number(litres) || 0 : 0,
            notes,
          });
          setExpenses((prev) => prev.map((x) => (x.id === editingId ? res.record : x)));
        } else {
          saveLocalExp(
            expenses.map((x) =>
              x.id === editingId
                ? { ...x, expense_date: expenseDate, category, amount_paise: amountPaise, notes }
                : x
            )
          );
        }
        setEditingId(null);
      } else if (accessToken) {
        const res = await createExpense(accessToken, {
          expense_date: expenseDate,
          category,
          amount_paise: amountPaise,
          litres: category === "fuel" ? Number(litres) || 0 : 0,
          notes,
        });
        setExpenses((prev) => [res.record, ...prev]);
      } else {
        saveLocalExp([
          {
            id: `local-${Date.now()}`,
            expense_date: expenseDate,
            category,
            amount_paise: amountPaise,
            notes,
          },
          ...expenses,
        ]);
      }
      setAmountRupees("");
      setLitres("");
      setNotes("");
      showToast(t.earningsPage.savedToast, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save expense", "error");
    }
  };

  const handleDeleteExp = async (exp: ExpenseRecord) => {
    setLastDeletedExp(exp);
    if (accessToken) {
      try {
        await deleteExpense(accessToken, exp.id);
      } catch {
        // ignore
      }
    }
    saveLocalExp(expenses.filter((x) => x.id !== exp.id));
    showToast(t.expensesPage.deletedExpense, "warning");
  };

  const handleUndoExp = async () => {
    if (!lastDeletedExp) return;
    const exp = lastDeletedExp;
    setLastDeletedExp(null);
    if (accessToken) {
      try {
        const res = await createExpense(accessToken, {
          expense_date: exp.expense_date,
          category: exp.category,
          amount_paise: exp.amount_paise,
          notes: exp.notes,
        });
        setExpenses((prev) => [res.record, ...prev]);
        return;
      } catch {
        // fallback
      }
    }
    saveLocalExp([exp, ...expenses]);
  };

  const handleSessionSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const onlineMin = Math.round((Number(onlineHours) || 0) * 60);
    const activeMin = Math.round((Number(activeHours) || 0) * 60);
    const km = Number(workKm) || 0;
    if (activeMin > onlineMin) {
      showToast("Active hours cannot exceed online hours.", "error");
      return;
    }

    const payload: Omit<SessionRecord, "id" | "is_demo"> = {
      session_date: sessionDate,
      online_minutes: onlineMin,
      active_minutes: activeMin,
      restaurant_wait_minutes: Math.max(0, onlineMin - activeMin),
      dark_store_wait_minutes: 0,
      travel_without_order_minutes: 0,
      work_km: km,
      empty_return_km: 0,
    };

    try {
      if (accessToken) {
        const res = await createSession(accessToken, payload);
        setSessions((prev) => [res.record, ...prev]);
      } else {
        saveLocalSes([{ id: `local-${Date.now()}`, ...payload }, ...sessions]);
      }
      showToast(t.earningsPage.savedToast, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save session", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#20C997]/40 bg-[#20C997]/10 p-3 text-xs font-semibold text-[#14213D] dark:text-slate-100">
        {t.expensesPage.actualFuelNote}
      </div>

      {/* Expense Entry */}
      <Card size="standard">
        <h1 className="font-display text-2xl font-extrabold text-[#14213D] dark:text-white">
          {t.expensesPage.addExpenseTitle}
        </h1>
        <form onSubmit={handleExpenseSubmit} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
          <Select
            label={t.expensesPage.category}
            value={category}
            onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
          >
            <option value="fuel">{t.expensesPage.fuel}</option>
            <option value="charging">{t.expensesPage.charging}</option>
            <option value="maintenance">{t.expensesPage.maintenance}</option>
            <option value="data">{t.expensesPage.data}</option>
            <option value="other">{t.expensesPage.other}</option>
          </Select>
          <Input
            label={t.expensesPage.date}
            type="date"
            value={expenseDate}
            onChange={(e) => setExpenseDate(e.target.value)}
            required
          />
          <Input
            label={t.expensesPage.amount}
            type="number"
            min="1"
            value={amountRupees}
            onChange={(e) => setAmountRupees(e.target.value)}
            required
          />
          {category === "fuel" && (
            <Input
              label={t.shiftCard.litresLabel}
              type="number"
              step="0.1"
              min="0"
              value={litres}
              onChange={(e) => setLitres(e.target.value)}
            />
          )}
          <Input
            label={t.expensesPage.notes}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <div className="sm:col-span-4 flex gap-2">
            <Button type="submit" variant="primary" icon={<Plus className="h-4 w-4" />}>
              {editingId ? t.expensesPage.updateExpense : t.expensesPage.saveExpense}
            </Button>
            {editingId && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setEditingId(null);
                  setAmountRupees("");
                }}
              >
                {t.common.close}
              </Button>
            )}
          </div>
        </form>
      </Card>

      {/* Work Session Entry */}
      <Card size="standard">
        <h2 className="font-display text-xl font-bold">{t.expensesPage.sessionTitle}</h2>
        <form onSubmit={handleSessionSubmit} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
          <Input
            label={t.expensesPage.date}
            type="date"
            value={sessionDate}
            onChange={(e) => setSessionDate(e.target.value)}
            required
          />
          <Input
            label={t.expensesPage.onlineHours}
            type="number"
            step="0.5"
            min="0"
            max="24"
            value={onlineHours}
            onChange={(e) => setOnlineHours(e.target.value)}
            required
          />
          <Input
            label={t.expensesPage.activeHours}
            type="number"
            step="0.5"
            min="0"
            max="24"
            value={activeHours}
            onChange={(e) => setActiveHours(e.target.value)}
            required
          />
          <Input
            label={t.expensesPage.workKm}
            type="number"
            step="1"
            min="0"
            value={workKm}
            onChange={(e) => setWorkKm(e.target.value)}
            required
          />
          <div className="sm:col-span-4">
            <Button type="submit" variant="profit" icon={<Plus className="h-4 w-4" />}>
              {t.expensesPage.saveSession}
            </Button>
          </div>
        </form>
      </Card>

      {lastDeletedExp && (
        <div className="flex items-center justify-between rounded-xl border border-[#F4A261] bg-[#F4A261]/15 px-4 py-2.5 text-sm">
          <span>
            {t.expensesPage.deletedExpense} ({lastDeletedExp.category} ·{" "}
            {formatINR(lastDeletedExp.amount_paise)})
          </span>
          <Button
            variant="secondary"
            size="sm"
            icon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={() => void handleUndoExp()}
          >
            {t.earningsPage.undoBtn}
          </Button>
        </div>
      )}

      {/* Expense History */}
      <Card size="receipt">
        <h2 className="font-display text-xl font-bold">{t.expensesPage.expenseHistory}</h2>
        <LaneDivider />
        {expenses.length === 0 ? (
          <EmptyState title={t.common.emptyTitle} description={t.common.emptyDesc} />
        ) : (
          <div className="space-y-2.5">
            {expenses.map((exp) => (
              <div
                key={exp.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status="caution" label={exp.category.toUpperCase()} />
                    <span className="text-xs text-slate-500">
                      {formatDateIST(exp.expense_date)}
                    </span>
                  </div>
                  {exp.notes && <p className="mt-1 text-xs text-slate-500">{exp.notes}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <MoneyFigure paise={exp.amount_paise} tone="loss" size="sm" />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingId(exp.id);
                      setCategory(exp.category);
                      setExpenseDate(exp.expense_date);
                      setAmountRupees(String(Math.round(exp.amount_paise / 100)));
                      setNotes(exp.notes);
                    }}
                  >
                    <Edit3 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => void handleDeleteExp(exp)}>
                    <Trash2 className="h-4 w-4 text-[#E63946]" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Work Sessions History */}
      <Card size="standard">
        <h2 className="font-display text-xl font-bold">{t.expensesPage.sessionHistory}</h2>
        <LaneDivider />
        {sessions.length === 0 ? (
          <EmptyState title={t.common.emptyTitle} description={t.common.emptyDesc} />
        ) : (
          <div className="space-y-2">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-800"
              >
                <div>
                  <span className="font-semibold">{formatDateIST(s.session_date)}</span>
                  <span className="ml-3 text-xs text-slate-500">
                    Online {(s.online_minutes / 60).toFixed(1)}h · Active{" "}
                    {(s.active_minutes / 60).toFixed(1)}h · {s.work_km} km
                    {s.distance_source ? ` (${s.distance_source})` : ""}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={async () => {
                    if (accessToken) {
                      try {
                        await deleteSession(accessToken, s.id);
                      } catch {
                        // ignore
                      }
                    }
                    saveLocalSes(sessions.filter((x) => x.id !== s.id));
                  }}
                >
                  <Trash2 className="h-4 w-4 text-[#E63946]" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
