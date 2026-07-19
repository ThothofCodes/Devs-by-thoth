"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Plus, Pencil, Trash2, CheckCircle2, AlertCircle, X, Save } from "lucide-react";

interface Service {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: "registration" | "design";
  price?: number;
  currency?: string;
  deliverables?: string[];
  isActive: boolean;
}

export default function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form state
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<"registration" | "design">("registration");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState<"KES" | "USD">("KES");
  const [deliverables, setDeliverables] = useState("");

  useEffect(() => {
    fetchServices();
  }, []);

  async function fetchServices() {
    try {
      const res = await fetch("/api/admin/services");
      if (res.ok) {
        const data = await res.json();
        setServices(data);
      }
    } catch {
      console.error("Failed to fetch services");
    } finally {
      setLoading(false);
    }
  }

  function startEdit(service: Service) {
    setEditingId(service.id);
    setSlug(service.slug);
    setTitle(service.title);
    setDescription(service.description);
    setCategory(service.category);
    setPrice(service.price ? String(service.price) : "");
    setCurrency((service.currency as "KES" | "USD") || "KES");
    setDeliverables(service.deliverables?.join("\n") || "");
    setShowForm(true);
  }

  function cancelEdit() {
    setEditingId(null);
    setShowForm(false);
    resetForm();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    try {
      const url = editingId ? `/api/admin/services/${editingId}` : "/api/admin/services";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          title,
          description,
          category,
          price: price ? Number(price) : undefined,
          currency: price ? currency : undefined,
          deliverables: deliverables
            .split("\n")
            .map((d) => d.trim())
            .filter(Boolean),
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage({ type: "success", text: data.message || (editingId ? "Service updated." : "Service created.") });
        setShowForm(false);
        setEditingId(null);
        resetForm();
        fetchServices();
      } else {
        setMessage({ type: "error", text: data.error || "Failed to save service." });
      }
    } catch {
      setMessage({ type: "error", text: "An error occurred." });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleActive(service: Service) {
    try {
      const res = await fetch(`/api/admin/services/${service.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !service.isActive }),
      });

      if (res.ok) {
        fetchServices();
      } else {
        const data = await res.json();
        setMessage({ type: "error", text: data.error || "Failed to update status." });
      }
    } catch {
      setMessage({ type: "error", text: "An error occurred updating status." });
    }
  }

  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
      if (res.ok) {
        setMessage({ type: "success", text: "Service deleted." });
        fetchServices();
      } else {
        const data = await res.json();
        setMessage({ type: "error", text: data.error || "Failed to delete." });
      }
    } catch {
      setMessage({ type: "error", text: "An error occurred." });
    } finally {
      setDeletingId(null);
    }
  }

  function resetForm() {
    setSlug("");
    setTitle("");
    setDescription("");
    setCategory("registration");
    setPrice("");
    setCurrency("KES");
    setDeliverables("");
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-papyrus">Services</h1>
          <p className="mt-2 text-sm text-papyrus-dim">
            Manage the services catalog. <a href="/services" className="underline underline-offset-2 hover:text-papyrus">View /services</a>
          </p>
        </div>
        <Button onClick={() => { if (editingId) cancelEdit(); else setShowForm(!showForm); }} size="sm">
          {showForm ? <><X className="mr-2 h-4 w-4" />Cancel</> : <><Plus className="mr-2 h-4 w-4" />Add Service</>}
        </Button>
      </div>

      {message && (
        <Alert className={`mt-4 ${message.type === "success" ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}`}>
          {message.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600" />
          )}
          <AlertDescription className={message.type === "success" ? "text-green-700" : "text-red-700"}>
            {message.text}
          </AlertDescription>
        </Alert>
      )}

      {showForm && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg text-papyrus">{editingId ? "Edit Service" : "Add New Service"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="slug">Slug</Label>
                  <Input id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="my-new-service" required disabled={!!editingId} />
                </div>
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="My New Service" required />
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the service..." required />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <select
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as "registration" | "design")}
                    className="w-full rounded-md border border-papyrus-dim/20 bg-transparent px-3 py-2 text-sm text-papyrus"
                  >
                    <option value="registration">Registration</option>
                    <option value="design">Design</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="price">Price (optional)</Label>
                  <Input id="price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="5000" />
                </div>
                <div>
                  <Label htmlFor="currency">Currency</Label>
                  <select
                    id="currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as "KES" | "USD")}
                    className="w-full rounded-md border border-papyrus-dim/20 bg-transparent px-3 py-2 text-sm text-papyrus"
                  >
                    <option value="KES">KES</option>
                    <option value="USD">USD</option>
                  </select>
                </div>
              </div>

              <div>
                <Label htmlFor="deliverables">Deliverables (one per line, optional)</Label>
                <Textarea id="deliverables" value={deliverables} onChange={(e) => setDeliverables(e.target.value)} placeholder="3 logo concepts&#10;2 revision rounds&#10;Final SVG and PNG files" rows={4} />
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={submitting}>
                  {submitting ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</>
                  ) : (
                    <><Save className="mr-2 h-4 w-4" />{editingId ? "Update Service" : "Create Service"}</>
                  )}
                </Button>
                {editingId && (
                  <Button type="button" variant="ghost" onClick={cancelEdit}>Cancel</Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="mt-8 text-center text-papyrus-dim">Loading services...</div>
      ) : services.length === 0 ? (
        <div className="mt-8 text-center text-papyrus-dim">No services yet. Add one above.</div>
      ) : (
        <div className="mt-8 space-y-4">
          {services.map((service) => (
            <Card key={service.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-bold text-papyrus">{service.title}</h3>
                      <span className="rounded-full bg-papyrus-dim/20 px-2 py-0.5 text-xs text-papyrus-dim">
                        {service.category}
                      </span>
                      {!service.isActive && (
                        <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-xs text-red-400">
                          Inactive
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-papyrus-dim">{service.description}</p>
                    {service.price && (
                      <p className="mt-1 text-sm font-bold text-gold-bright">
                        {service.currency} {service.price.toLocaleString()}
                      </p>
                    )}
                    {service.deliverables && service.deliverables.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs text-papyrus-dim">Deliverables:</p>
                        <ul className="mt-1 space-y-0.5">
                          {service.deliverables.map((d) => (
                            <li key={d} className="text-xs text-papyrus-dim">• {d}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(service)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        service.isActive ? "bg-teal" : "bg-papyrus-dim/30"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          service.isActive ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                    <Button variant="ghost" size="sm" onClick={() => startEdit(service)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(service.id, service.title)}
                      disabled={deletingId === service.id}
                    >
                      {deletingId === service.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4 text-red-400" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
