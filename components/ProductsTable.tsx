"use client";

import type { DashboardProduct } from "@/lib/types/database";
import { formatPkr, formatUsd } from "@/components/SummaryCards";

interface ProductsTableProps {
  products: DashboardProduct[];
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => Promise<void>;
}

export function ProductsTable({
  products,
  isLoading,
  errorMessage,
  onRetry,
}: ProductsTableProps) {
  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-6 py-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Product Inventory
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Live records from{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700">
              dashboard_products
            </code>
          </p>
        </div>
        <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 tabular-nums">
          {products.length} {products.length === 1 ? "record" : "records"}
        </span>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="m-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <div className="flex items-center gap-2.5">
            <svg
              className="h-4 w-4 shrink-0 text-rose-500"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
              />
            </svg>
            <span>Failed to load products: {errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => void onRetry()}
            className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-100"
          >
            Retry
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="divide-y divide-slate-100 p-6">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-4 py-3.5">
              <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
              <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-20 animate-pulse rounded bg-slate-100" />
              <div className="h-6 w-20 animate-pulse rounded-full bg-slate-100" />
              <div className="h-4 flex-1 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : products.length === 0 && !errorMessage ? (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.6}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3l3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
              />
            </svg>
          </div>
          <h3 className="text-sm font-semibold text-slate-900">
            No products found
          </h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Your inventory table is currently empty. Add your first product
            using the form to see live metrics and rows here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-6 py-3.5">
                  Name
                </th>
                <th scope="col" className="px-6 py-3.5">
                  Category
                </th>
                <th scope="col" className="px-6 py-3.5 text-right">
                  Price (PKR)
                </th>
                <th scope="col" className="px-6 py-3.5 text-right">
                  Price (USD)
                </th>
                <th scope="col" className="px-6 py-3.5">
                  Stock Status
                </th>
                <th scope="col" className="px-6 py-3.5">
                  Description
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {products.map((product) => {
                const isInStock = product.stock_status === "In Stock";

                return (
                  <tr
                    key={product.id}
                    className="transition hover:bg-slate-50/80"
                  >
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-900">
                      {product.name}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {product.category}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right font-medium text-slate-900 tabular-nums">
                      {formatPkr(Number(product.price_pkr) || 0)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right text-slate-600 tabular-nums">
                      {formatUsd(Number(product.price_usd) || 0)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
                          isInStock
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                            : "bg-rose-50 text-rose-700 ring-rose-600/20"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isInStock ? "bg-emerald-500" : "bg-rose-500"
                          }`}
                        />
                        {product.stock_status}
                      </span>
                    </td>
                    <td className="max-w-xs px-6 py-4 text-slate-600">
                      <p className="line-clamp-2">
                        {product.description?.trim() ? product.description : "—"}
                      </p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
