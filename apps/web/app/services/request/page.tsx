import ServiceRequestForm from "@/components/service-request-form";
import { getServiceBySlug } from "@/lib/services-catalog";

export const metadata = {
  title: "Request a service — Devs by Thoth",
};

export default async function ServiceRequestPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;
  const selected = getServiceBySlug(service);

  return (
    <div className="mx-auto max-w-xl px-6 py-20">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-teal">
        Request a service
      </p>
      <h1 className="mt-3 font-display text-2xl font-black text-papyrus md:text-3xl">
        {selected?.title || "New request"}
      </h1>
      <p className="mt-3 text-papyrus-dim">
        {selected?.description || "Fill out the form below to request our services."}
      </p>

      <div className="mt-10">
        <ServiceRequestForm />
      </div>
    </div>
  );
}