"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getServiceBySlug } from "@/lib/services-catalog";
import Link from "next/link";

type TransactionItem = {
  id: string;
  serviceRequestId: string;
  transactionId: string | null;
  amount: number;
  currency: string;
  phoneNumber: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  status: string;
  paymentMethod: string;
  checkoutRequestId: string | null;
  apiRef: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  serviceType: string | null;
  serviceName: string | null;
  serviceEmail: string | null;
  serviceStatus: string | null;
};

type StatusFilter = "all" | "pending" | "completed" | "failed" | "cancelled";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  completed: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  failed: "bg-carnelian/15 text-carnelian border-carnelian/30",
  cancelled: "bg-papyrus-dim/15 text-papyrus-dim border-papyrus-dim/30",
};

const STATUS_DOTS: Record<string, string> = {
  pending: "bg-amber-400",
  completed: "bg-emerald-400",
  failed: "bg-carnelian",
  cancelled: "bg-papyrus-dim",
};

async function fetchTransactions(): Promise<TransactionItem[]> {
  const res = await fetch("/api/admin/transactions");
  if (!res.ok) throw new Error("Failed to load transactions");
  return res.json();
}

function formatCurrency(amount: number, currency: string) {
  return `${currency} ${amount.toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatPhone(phone: string) {
  // Format 254XXXXXXXXXX → +254 XXX XXX XXXX
  if (phone.startsWith("254") && phone.length === 12) {
    return `+${phone.slice(0, 3)} ${phone.slice(3, 6)} ${phone.slice(6, 9)} ${phone.slice(9)}`;
  }
  return phone;
}

export default function TransactionsPage() {
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin", "transactions"],
    queryFn: fetchTransactions,
  });

  const filtered = data?.filter(
    (t) => filter === "all" || t.status === filter,
  );

  const counts = {
    all: data?.length ?? 0,
    pending: data?.filter((t) => t.status === "pending").length ?? 0,
    completed: data?.filter((t) => t.status === "completed").length ?? 0,
    failed: data?.filter((t) => t.status === "failed").length ?? 0,
    cancelled: data?.filter((t) => t.status === "cancelled").length ?? 0,
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-papyrus">
            M-Pesa Transactions
          </h1>
          <p className="mt-1 text-sm text-papyrus-dim">
            All payment transactions across service requests.
          </p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {(["all", "pending", "completed", "failed", "cancelled"] as const).map(
          (key) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`rounded-lg border p-3 text-left transition-colors ${
                filter === key
                  ? "border-gold-bright/50 bg-gold-bright/5"
                  : "border-papyrus-dim/15 hover:border-papyrus-dim/30"
              }`}
            >
              <p className="text-xs uppercase tracking-wide text-papyrus-dim">
                {key}
              </p>
              <p className="mt-1 font-display text-xl font-bold text-papyrus">
                {counts[key]}
              </p>
            </button>
          ),
        )}
      </div>

      {/* Transaction list */}
      {isLoading && (
        <p className="mt-8 text-sm text-papyrus-dim">Loading transactions…</p>
      )}
      {isError && (
        <p className="mt-8 text-sm text-carnelian">
          Could not load transactions.
        </p>
      )}
      {!isLoading && !isError && filtered?.length === 0 && (
        <p className="mt-8 text-sm text-papyrus-dim">
          {filter === "all"
            ? "No transactions yet."
            : `No ${filter} transactions.`}
        </p>
      )}

      <div className="mt-6 space-y-3">
        {filtered?.map((tx) => {
          const service = tx.serviceType
            ? getServiceBySlug(tx.serviceType)
            : null;
          const isExpanded = expandedId === tx.id;
          const fullName =
            [tx.firstName, tx.lastName].filter(Boolean).join(" ") || "—";

          return (
            <div
              key={tx.id}
              className="rounded-lg border border-papyrus-dim/20 transition-colors hover:border-papyrus-dim/30"
            >
              {/* Main row — always visible */}
              <button
                onClick={() =>
                  setExpandedId(isExpanded ? null : tx.id)
                }
                className="flex w-full items-start justify-between gap-4 p-5 text-left"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Status dot + badge */}
                    <span className="flex items-center gap-1.5">
                      <span
                        className={`inline-block h-2 w-2 rounded-full ${STATUS_DOTS[tx.status] ?? "bg-papyrus-dim"}`}
                      />
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${STATUS_STYLES[tx.status] ?? "bg-papyrus-dim/10 text-papyrus-dim border-papyrus-dim/20"}`}
                      >
                        {tx.status}
                      </span>
                    </span>

                    {/* Amount */}
                    <span className="font-display text-base font-bold text-papyrus">
                      {formatCurrency(tx.amount, tx.currency)}
                    </span>

                    {/* Phone */}
                    <span className="text-xs text-papyrus-dim">
                      {formatPhone(tx.phoneNumber)}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-papyrus-dim">
                    <span>{fullName}</span>
                    {tx.email && <span>{tx.email}</span>}
                    {service && (
                      <span className="text-papyrus-dim/70">
                        {service.title}
                      </span>
                    )}
                    {tx.createdAt && (
                      <span className="text-papyrus-dim/50">
                        {new Date(tx.createdAt).toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>

                {/* Expand chevron */}
                <svg
                  className={`mt-1 h-4 w-4 shrink-0 text-papyrus-dim transition-transform ${isExpanded ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {/* Expanded details */}
              {isExpanded && (
                <div className="border-t border-papyrus-dim/10 px-5 pb-5 pt-4">
                  <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                    <Detail label="Transaction ID" value={tx.transactionId} />
                    <Detail label="API Reference" value={tx.apiRef} />
                    <Detail
                      label="Checkout Request ID"
                      value={tx.checkoutRequestId}
                    />
                    <Detail label="Payment Method" value={tx.paymentMethod} />
                    <Detail label="Phone Number" value={formatPhone(tx.phoneNumber)} />
                    <Detail label="Full Name" value={fullName} />
                    <Detail label="Email" value={tx.email} />
                    <Detail
                      label="Created"
                      value={
                        tx.createdAt
                          ? new Date(tx.createdAt).toLocaleString()
                          : undefined
                      }
                    />
                    <Detail
                      label="Updated"
                      value={
                        tx.updatedAt
                          ? new Date(tx.updatedAt).toLocaleString()
                          : undefined
                      }
                    />
                  </dl>

                  {/* Linked service request */}
                  {tx.serviceRequestId && (
                    <div className="mt-4 rounded-md border border-papyrus-dim/10 bg-obsidian/30 p-3">
                      <p className="text-xs uppercase tracking-wide text-papyrus-dim/60">
                        Linked Service Request
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-papyrus-dim">
                        {service && (
                          <span className="text-papyrus">{service.title}</span>
                        )}
                        {tx.serviceName && <span>{tx.serviceName}</span>}
                        {tx.serviceEmail && <span>{tx.serviceEmail}</span>}
                        {tx.serviceStatus && (
                          <span className="text-xs uppercase text-papyrus-dim/60">
                            {tx.serviceStatus.replace("_", " ")}
                          </span>
                        )}
                        <Link
                          href={`/admin/service-requests`}
                          className="ml-auto text-xs text-gold-bright/70 hover:text-gold-bright"
                        >
                          View request →
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div>
      <dt className="text-xs text-papyrus-dim/50">{label}</dt>
      <dd className="mt-0.5 font-mono text-xs text-papyrus-dim">
        {value || "—"}
      </dd>
    </div>
  );
}
