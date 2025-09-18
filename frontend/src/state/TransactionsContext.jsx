import { createContext, useContext, useMemo, useState } from "react";

const TransactionsContext = createContext(null);

const INITIAL = [
  {
    id: "t1",
    date: "2025-09-01",
    description: "Salary Sept",
    amount: 3500,
    type: "income",
    category: "Salary",
    merchant: "Employer Inc.",
  },
  {
    id: "t2",
    date: "2025-09-02",
    description: "Grocery Store",
    amount: -86.42,
    type: "expense",
    category: "Groceries",
    merchant: "Fresh Mart",
  },
  {
    id: "t3",
    date: "2025-09-03",
    description: "Electric Bill",
    amount: -120.1,
    type: "expense",
    category: "Utilities",
    merchant: "City Power",
  },
];

export function TransactionsProvider({ children }) {
  const [transactions, setTransactions] = useState(INITIAL);

  const value = useMemo(
    () => ({
      transactions,
      setTransactions,
      appendTransactions: (items) => {
        const withIds = items.map((t, i) => ({
          id: t.id || `u-${Date.now()}-${i}`,
          ...t,
        }));
        setTransactions((prev) => [...withIds, ...prev]);
      },
    }),
    [transactions]
  );

  return (
    <TransactionsContext.Provider value={value}>
      {children}
    </TransactionsContext.Provider>
  );
}

export function useTransactions() {
  const ctx = useContext(TransactionsContext);
  if (!ctx)
    throw new Error("useTransactions must be used within TransactionsProvider");
  return ctx;
}
