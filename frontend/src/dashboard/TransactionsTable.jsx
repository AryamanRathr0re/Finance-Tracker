import { useMemo, useState } from "react";
import { format } from "date-fns";

export function TransactionsTable({ transactions, onUpdate }) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState("date");
  const [sortDir, setSortDir] = useState("desc");

  const filtered = useMemo(() => {
    const normalized = query.toLowerCase();
    return transactions.filter(
      (t) =>
        t.description.toLowerCase().includes(normalized) ||
        (t.merchant || "").toLowerCase().includes(normalized) ||
        (t.category || "").toLowerCase().includes(normalized)
    );
  }, [transactions, query]);

  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      let va = a[sortKey];
      let vb = b[sortKey];
      if (sortKey === "date") {
        va = new Date(a.date).getTime();
        vb = new Date(b.date).getTime();
      }
      if (va < vb) return sortDir === "asc" ? -1 : 1;
      if (va > vb) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return copy;
  }, [filtered, sortKey, sortDir]);

  function toggleSort(key) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  function onInlineEdit(id, field, value) {
    const updated = transactions.map((t) =>
      t.id === id ? { ...t, [field]: value } : t
    );
    onUpdate(updated);
  }

  return (
    <div className="bg-white rounded-lg border border-zinc-200">
      <div className="p-3 flex items-center justify-between gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search description, merchant, category"
          className="w-full md:w-80 rounded-md border border-zinc-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-zinc-50 text-zinc-600">
            <tr>
              <th
                className="text-left px-4 py-2 cursor-pointer"
                onClick={() => toggleSort("date")}
              >
                Date
              </th>
              <th className="text-left px-4 py-2">Description</th>
              <th className="text-left px-4 py-2">Merchant</th>
              <th
                className="text-left px-4 py-2 cursor-pointer"
                onClick={() => toggleSort("amount")}
              >
                Amount
              </th>
              <th className="text-left px-4 py-2">Category</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((t) => (
              <tr key={t.id} className="border-t">
                <td className="px-4 py-2 text-zinc-700">
                  {format(new Date(t.date), "yyyy-MM-dd")}
                </td>
                <td className="px-4 py-2">
                  <input
                    className="w-full rounded border border-transparent px-2 py-1 hover:border-zinc-300 focus:border-sky-500 focus:outline-none"
                    value={t.description}
                    onChange={(e) =>
                      onInlineEdit(t.id, "description", e.target.value)
                    }
                  />
                </td>
                <td className="px-4 py-2">
                  <input
                    className="w-full rounded border border-transparent px-2 py-1 hover:border-zinc-300 focus:border-sky-500 focus:outline-none"
                    value={t.merchant}
                    onChange={(e) =>
                      onInlineEdit(t.id, "merchant", e.target.value)
                    }
                  />
                </td>
                <td
                  className={`px-4 py-2 font-medium ${
                    t.amount < 0 ? "text-rose-600" : "text-emerald-600"
                  }`}
                >
                  {t.amount < 0 ? "-" : ""}${Math.abs(t.amount).toFixed(2)}
                </td>
                <td className="px-4 py-2">
                  <input
                    className="w-full rounded border border-transparent px-2 py-1 hover:border-zinc-300 focus:border-sky-500 focus:outline-none"
                    value={t.category}
                    onChange={(e) =>
                      onInlineEdit(t.id, "category", e.target.value)
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

