"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import type { StockStatus } from "@/lib/types/database";

interface AddProductFormProps {
  onProductAdded: () => Promise<void>;
}

const INITIAL_FORM_STATE = {
  name: "",
  category: "",
  price_pkr: "",
  price_usd: "",
  stock_status: "In Stock" as StockStatus,
  description: "",
};

export function AddProductForm({ onProductAdded }: AddProductFormProps) {
  const [form, setForm] = useState(INITIAL_FORM_STATE);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedName = form.name.trim();
    const trimmedCategory = form.category.trim();
    const parsedPkr = Number(form.price_pkr);
    const parsedUsd = Number(form.price_usd);

    if (!trimmedName || !trimmedCategory) {
      setErrorMessage("Product name and category are required.");
      return;
    }

    if (!Number.isFinite(parsedPkr) || parsedPkr < 0) {
      setErrorMessage("Please enter a valid non-negative PKR price.");
      return;
    }

    if (!Number.isFinite(parsedUsd) || parsedUsd < 0) {
      setErrorMessage("Please enter a valid non-negative USD price.");
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setErrorMessage(
          userError?.message ??
            "Your session has expired. Please sign in again to add products."
        );
        setIsSubmitting(false);
        return;
      }

      const { error: insertError } = await supabase
        .from("dashboard_products")
        .insert({
          user_id: user.id,
          name: trimmedName,
          category: trimmedCategory,
          price_pkr: parsedPkr,
          price_usd: parsedUsd,
          stock_status: form.stock_status,
          description: form.description.trim(),
        });

      if (insertError) {
        setErrorMessage(insertError.message);
        setIsSubmitting(false);
        return;
      }

      setForm(INITIAL_FORM_STATE);
      setSuccessMessage(`"${trimmedName}" was added to your inventory.`);
      await onProductAdded();
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Failed to add product. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-slate-900">
          Add New Product
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Insert a new item into your live Supabase inventory.
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
        >
          <svg
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-500"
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
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-700"
        >
          <svg
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="product-name"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Product Name
          </label>
          <input
            id="product-name"
            name="name"
            type="text"
            required
            value={form.name}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, name: e.target.value }))
            }
            placeholder="e.g. Wireless Mechanical Keyboard"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
          />
        </div>

        <div>
          <label
            htmlFor="product-category"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Category
          </label>
          <input
            id="product-category"
            name="category"
            type="text"
            required
            value={form.category}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, category: e.target.value }))
            }
            placeholder="e.g. Peripherals"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="product-price-pkr"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Price (PKR)
            </label>
            <input
              id="product-price-pkr"
              name="price_pkr"
              type="number"
              min="0"
              step="any"
              required
              value={form.price_pkr}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, price_pkr: e.target.value }))
              }
              placeholder="25000"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 tabular-nums transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>

          <div>
            <label
              htmlFor="product-price-usd"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Price (USD)
            </label>
            <input
              id="product-price-usd"
              name="price_usd"
              type="number"
              min="0"
              step="any"
              required
              value={form.price_usd}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, price_usd: e.target.value }))
              }
              placeholder="89.99"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 tabular-nums transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="product-stock-status"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Stock Status
          </label>
          <select
            id="product-stock-status"
            name="stock_status"
            value={form.stock_status}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                stock_status: e.target.value as StockStatus,
              }))
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
          >
            <option value="In Stock">In Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="product-description"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Description
          </label>
          <textarea
            id="product-description"
            name="description"
            rows={3}
            value={form.description}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, description: e.target.value }))
            }
            placeholder="Brief details about specifications or availability..."
            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Adding Product...
            </>
          ) : (
            <>
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4.5v15m7.5-7.5h-15"
                />
              </svg>
              Add Product
            </>
          )}
        </button>
      </form>
    </section>
  );
}
