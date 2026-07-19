"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getServiceBySlug } from "@/lib/services-catalog";

type ServiceRequestStatus = "new" | "in_review" | "in_progress" | "completed" | "archived";

type ServiceRequestItem = {
  id: string;
  serviceType: string;
  name: string;
  email: string;
  phone?: string;
  details: string;
  attachmentNote?: string;
  status: ServiceRequestStatus;
  createdAt: string;
};

const STATUSES: ServiceRequestStatus[] = [
  "new",
  "in_review",
  "in_progress",
  "completed",
  "archived",
];

async function fetchServiceRequests(): Promise<ServiceRequestItem[]> {
  const res = await fetch("/api/admin/service-requests");
  if (!res.ok) throw new Error("Failed to load service requests");
  return res.json();
}

export default function ServiceRequestsInboxPage() {
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin", "service-requests"],
    queryFn: fetchServiceRequests,
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: ServiceRequestStatus }) => {
      const res = await fetch("/api/admin/service-requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "service-requests"] });
    },
  });

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-papyrus">Service requests</h1>

      {isLoading && <p className="mt-6 text-sm text-papyrus-dim">Loading…</p>}
      {isError && (
        <p className="mt-6 text-sm text-carnelian">Could not load requests.</p>
      )}
      {data?.length === 0 && (
        <p className="mt-6 text-sm text-papyrus-dim">No requests yet.</p>
      )}

      <div className="mt-6 space-y-4">
        {data?.map((item) => {
          const service = getServiceBySlug(item.serviceType);
          return (
            <div key={item.id} className="rounded-lg border border-papyrus-dim/20 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-display text-base font-bold text-papyrus">
                    {service?.title ?? item.serviceType}
                  </p>
                  <p className="mt-1 text-sm text-papyrus-dim">
                    {item.name} · {item.email}
                    {item.phone ? ` · ${item.phone}` : ""}
                  </p>
                  <p className="mt-1 text-xs text-papyrus-dim/70">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
                <select
                  value={item.status}
                  disabled={updateStatus.isPending}
                  onChange={(e) =>
                    updateStatus.mutate({
                      id: item.id,
                      status: e.target.value as ServiceRequestStatus,
                    })
                  }
                  className="rounded-md border border-papyrus-dim/30 bg-obsidian-raised px-3 py-1.5 text-xs uppercase tracking-wide text-papyrus"
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status.replace("_", " ")}
                    </option>
                  ))}
                </select>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm text-papyrus-dim">
                {item.details}
              </p>
              {item.attachmentNote && (
                <p className="mt-2 text-xs text-papyrus-dim/80">
                  Attachments noted: {item.attachmentNote}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
