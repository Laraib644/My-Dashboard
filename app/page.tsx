"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { DashboardProduct } from "@/lib/types/database";
import { SummaryCards, type DashboardSummary } from "@/components/SummaryCards";
import { AddProductForm } from "@/components/AddProductForm";
import { ProductsTable } from "@/components/ProductsTable";

export default function DashboardPage() {
  const router = useRouter();
  const [authChecking, setAuthChecking] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [products, setProducts] = useState<DashboardProduct[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const fetchProducts = useCallback(async () => {
    setIsLoadingProducts(true);
    setFetchError(null);

    try {
      const supabase = createClient();
      const { data, error, status, statusText } = await supabase
        .from("dashboard_products")
        .select("*");

      console.log("[Dashboard] dashboard_products select('*') result:", {
        data,
        error,
        status,
        statusText,
      });

      if (error) {
        const details = [error.code, error.message, error.details, error.hint]
          .filter(Boolean)
          .join(" | ");
        setFetchError(details || "Failed to fetch dashboard_products.");
        return;
      }

      const sortedRows = ((data as DashboardProduct[]) ?? []).slice().sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setProducts(sortedRows);
    } catch (err) {
      console.error("[Dashboard] fetchProducts exception:", err);
      setFetchError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while fetching products."
      );
    } finally {
      setIsLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    let unsubscribe: (() => void) | undefined;

    async function verifySessionAndLoad() {
      try {
        console.log("[Dashboard] Supabase env check:", {
          hasUrl: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
          url: process.env.NEXT_PUBLIC_SUPABASE_URL,
          hasPublishableKey: Boolean(
            process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
          ),
        });

        const supabase = createClient();
        const userResult = await supabase.auth.getUser();
        console.log("[Dashboard] supabase.auth.getUser() result:", userResult);

        const {
          data: { user },
          error,
        } = userResult;

        if (!isMounted) return;

        if (!user && (!error || error.name === "AuthSessionMissingError")) {
          router.replace("/login");
          return;
        }

        if (error || !user) {
          setFetchError(`Auth error: ${error?.message ?? "No active user session."}`);
          setAuthChecking(false);
          setIsLoadingProducts(false);
          return;
        }

        setUserEmail(user.email ?? null);
        setAuthChecking(false);

        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
          if (!session?.user) {
            router.replace("/login");
          }
        });
        unsubscribe = () => subscription.unsubscribe();

        await fetchProducts();
      } catch (err) {
        if (!isMounted) return;
        setFetchError(
          err instanceof Error
            ? err.message
            : "Unable to verify authentication session."
        );
        setAuthChecking(false);
        setIsLoadingProducts(false);
      }
    }

    verifySessionAndLoad();

    return () => {
      isMounted = false;
      unsubscribe?.();
    };
  }, [fetchProducts, router]);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.replace("/login");
      router.refresh();
    } catch (err) {
      setFetchError(
        err instanceof Error ? err.message : "Failed to sign out."
      );
      setIsLoggingOut(false);
    }
  }

  const summary = useMemo<DashboardSummary>(() => {
    const totalProducts = products.length;
    const inStockCount = products.filter(
      (product) => product.stock_status === "In Stock"
    ).length;
    const outOfStockCount = products.filter(
      (product) => product.stock_status === "Out of Stock"
    ).length;
    const totalValuePkr = products.reduce(
      (sum, product) => sum + (Number(product.price_pkr) || 0),
      0
    );
    const averagePricePkr =
      totalProducts > 0 ? totalValuePkr / totalProducts : 0;

    return {
      totalProducts,
      inStockCount,
      outOfStockCount,
      totalValuePkr,
      averagePricePkr,
    };
  }, [products]);

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-medium text-slate-600 shadow-sm">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
          Verifying session...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.8}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 5.625c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-slate-900">
                Inventory Dashboard
              </h1>
              <p className="text-xs text-slate-500">
                {userEmail ? `Signed in as ${userEmail}` : "Authenticated session"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void fetchProducts()}
              disabled={isLoadingProducts}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg
                className={`h-4 w-4 text-slate-500 ${
                  isLoadingProducts ? "animate-spin" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.8}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                />
              </svg>
              Refresh
            </button>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.8}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
                />
              </svg>
              {isLoggingOut ? "Signing out..." : "Logout"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {fetchError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800 shadow-xs"
          >
            <div className="flex items-start gap-2.5">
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
              <div>
                <p className="font-semibold">Error loading dashboard data</p>
                <p className="mt-0.5 break-all text-rose-700">{fetchError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void fetchProducts()}
              className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-100"
            >
              Retry
            </button>
          </div>
        )}

        <SummaryCards summary={summary} isLoading={isLoadingProducts} />

        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
          <div className="xl:col-span-4">
            <AddProductForm onProductAdded={fetchProducts} />
          </div>
          <div className="xl:col-span-8">
            <ProductsTable
              products={products}
              isLoading={isLoadingProducts}
              errorMessage={fetchError}
              onRetry={fetchProducts}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
