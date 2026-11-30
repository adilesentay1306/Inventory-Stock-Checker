import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Package,
  PackageSearch,
  XCircle,
} from "lucide-react";
import {
  checkStockAvailability,
  getInventory,
  MAX_QUANTITY,
  MIN_QUANTITY,
  type StockCheckResult,
} from "@/inventory";

const SKUS = getInventory().map((item) => item.sku);

function ResultPanel({ result }: { result: StockCheckResult }) {
  if (!result.ok) {
    return (
      <div
        role="alert"
        className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
      >
        <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
        <div>
          <p className="font-semibold">Request rejected</p>
          <p className="mt-0.5">{result.error}</p>
        </div>
      </div>
    );
  }

  if (result.status === "Available") {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
      >
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
        <div>
          <p className="font-semibold">Available</p>
          <p className="mt-0.5">
            {result.quantity} unit{result.quantity === 1 ? "" : "s"} of{" "}
            {result.sku} can be fulfilled — {result.quantityInStock} in stock.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
    >
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
      <div>
        <p className="font-semibold">Unavailable</p>
        <p className="mt-0.5">
          {result.reason} ({result.sku} has {result.quantityInStock} in stock.)
        </p>
      </div>
    </div>
  );
}

function App() {
  const [sku, setSku] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [result, setResult] = useState<StockCheckResult | null>(null);

  const inventory = getInventory();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedQuantity = Number(quantity);
    setResult(checkStockAvailability(sku, parsedQuantity));
  }

  const inputClasses =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20";

  return (
    <div className="min-h-screen bg-slate-100 py-12 px-4">
      <main className="mx-auto w-full max-w-lg">
        <header className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
            <Package className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Inventory Stock Checker
            </h1>
            <p className="text-sm text-slate-600">
              Check whether an order quantity can be fulfilled.
            </p>
          </div>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="sku"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                SKU
              </label>
              <input
                id="sku"
                type="text"
                value={sku}
                onChange={(event) => setSku(event.target.value)}
                placeholder="e.g. LAPTOP-01"
                className={inputClasses}
                autoComplete="off"
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Known SKUs: {SKUS.join(", ")}
              </p>
            </div>

            <div>
              <label
                htmlFor="quantity"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Quantity
              </label>
              <input
                id="quantity"
                type="number"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                min={MIN_QUANTITY}
                max={MAX_QUANTITY}
                className={inputClasses}
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Whole number between {MIN_QUANTITY} and {MAX_QUANTITY}.
              </p>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 active:scale-[0.99]"
            >
              <PackageSearch className="h-4 w-4" />
              Check stock
            </button>
          </form>

          {result && (
            <div className="mt-6">
              <ResultPanel result={result} />
            </div>
          )}
        </section>

        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <h2 className="border-b border-slate-200 px-6 py-4 text-sm font-semibold text-slate-700">
            Current sample inventory
          </h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-6 py-2.5 font-medium">SKU</th>
                <th className="px-6 py-2.5 font-medium">Item</th>
                <th className="px-6 py-2.5 text-right font-medium">Stock</th>
                <th className="px-6 py-2.5 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => (
                <tr key={item.sku} className="border-b border-slate-50 last:border-0">
                  <td className="px-6 py-3 font-medium text-slate-900">
                    {item.sku}
                  </td>
                  <td className="px-6 py-3 text-slate-700">{item.name}</td>
                  <td className="px-6 py-3 text-right text-slate-700">
                    {item.quantityInStock}
                  </td>
                  <td className="px-6 py-3 text-right">
                    {item.isOnHold ? (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                        On hold
                      </span>
                    ) : item.quantityInStock > 0 ? (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                        In stock
                      </span>
                    ) : (
                      <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
                        Out of stock
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}

export default App;
