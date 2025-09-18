import { useMemo } from "react";
import { SummaryCards } from "./SummaryCards";
import { TransactionsTable } from "./TransactionsTable";
import { CategoryChart } from "./CategoryChart";
import { UploadDropzone } from "./UploadDropzone";
import { BillPDFButton } from "./BillPDFButton";
import { useTransactions } from "../state/TransactionsContext.jsx";

export function Dashboard() {
  const { transactions, setTransactions } = useTransactions();

  const summary = useMemo(() => {
    const income = transactions
      .filter((t) => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions
      .filter((t) => t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    const net = income - expenses;
    return { income, expenses, net };
  }, [transactions]);

  return (
    <div className="mx-auto max-w-7xl p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">
          Finance Dashboard
        </h1>
        <div className="flex items-center gap-3">
          <UploadDropzone onFiles={(f) => console.log("files:", f)} />
          <BillPDFButton transactions={transactions} summary={summary} />
        </div>
      </header>

      <SummaryCards
        income={summary.income}
        expenses={summary.expenses}
        net={summary.net}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <TransactionsTable
            transactions={transactions}
            onUpdate={setTransactions}
          />
        </div>
        <div>
          <CategoryChart transactions={transactions} />
        </div>
      </div>
    </div>
  );
}
