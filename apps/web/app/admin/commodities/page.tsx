"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Plus, Pencil, Trash2, CheckCircle2, AlertCircle, X, Save } from "lucide-react";

interface Commodity {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: "starter-kits" | "blueprints" | "templates";
  price: number;
  currency: string;
  externalUrl: string;
  badge?: string;
  isActive: boolean;
}

export default function AdminCommoditiesPage() {
  const [commodities, setCommodities] = useState<Commodity[]>([]);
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
  const [category, setCategory] = useState<"starter-kits" | "blueprints" | "templates">("starter-kits");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState<"KES" | "USD">("USD");
  const [externalUrl, setExternalUrl] = useState("");
  const [badge, setBadge] = useState("");

  useEffect(() => {
    fetchCommodities();
  }, []);

  async function fetchCommodities() {
    try {
      const res = await fetch("/api/admin/commodities");
      if (res.ok) {
        const data = await res.json();
        setCommodities(data);
      }
    } catch {
      console.error("Failed to fetch commodities");
    } finally {
      setLoading(false);
    }
  }

  function startEdit(commodity: Commodity) {
    setEditingId(commodity.id);
    setSlug(commodity.slug);
    setTitle(commodity.title);
    setDescription(commodity.description);
    setCategory(commodity.category);
    setPrice(String(commodity.price));
    setCurrency(commodity.currency as "KES" | "USD");
    setExternalUrl(commodity.externalUrl);
    setBadge(commodity.badge || "");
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
      const url = editingId ? `/api/admin/commodities/${editingId}` : "/api/admin/commodities";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          title,
          description,
          category,
          price: Number(price),
          currency,
          externalUrl,
          badge: badge || undefined,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage({ type: "success", text: data.message || (editingId ? "Product updated." : "Product created.") });
        setShowForm(false);
        setEditingId(null);
        resetForm();
        fetchCommodities();
      } else {
        setMessage({ type: "error", text: data.error || "Failed to save product." });
      }
    } catch {
      setMessage({ type: "error", text: "An error occurred." });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleActive(commodity: Commodity) {
    try {
      const res = await fetch(`/api/admin/commodities/${commodity.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !commodity.isActive }),
      });

      if (res.ok) {
        fetchCommodities();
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
      const res = await fetch(`/api/admin/commodities/${id}`, { method: "DELETE" });
      if (res.ok) {
        setMessage({ type: "success", text: "Product deleted." });
        fetchCommodities();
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
    setCategory("starter-kits");
    setPrice("");
    setCurrency("USD");
    setExternalUrl("");
    setBadge("");
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-papyrus">Shop Products</h1>
          <p className="mt-2 text-sm text-papyrus-dim">
            Manage digital products for the public shop. <a href="/shop" className="underline underline-offset-2 hover:text-papyrus">View /shop</a>
          </p>
        </div>
        <Button onClick={() => { if (editingId) cancelEdit(); else setShowForm(!showForm); }} size="sm">
          {showForm ? <><X className="mr-2 h-4 w-4" />Cancel</> : <><Plus className="mr-2 h-4 w-4" />Add Product</>}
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
            <CardTitle className="text-lg text-papyrus">{editingId ? "Edit Product" : "Add New Product"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="slug">Slug</Label>
                  <Input id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="my-product" required disabled={!!editingId} />
                </div>
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="My Product" required />
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the product..." required />
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <select
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as "starter-kits" | "blueprints" | "templates")}
                    className="w-full rounded-md border border-papyrus-dim/20 bg-transparent px-3 py-2 text-sm text-papyrus"
                  >
                    <option value="starter-kits">Starter Kits</option>
                    <option value="blueprints">Blueprints</option>
                    <option value="templates">Templates</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="price">Price</Label>
                  <Input id="price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="29" required />
                </div>
                <div>
                  <Label htmlFor="currency">Currency</Label>
                  <select
                    id="currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as "KES" | "USD")}
                    className="w-full rounded-md border border-papyrus-dim/20 bg-transparent px-3 py-2 text-sm text-papyrus"
                  >
                    <option value="USD">USD</option>
                    <option value="KES">KES</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="badge">Badge (optional)</Label>
                  <Input id="badge" value={badge} onChange={(e) => setBadge(e.target.value)} placeholder="Most Popular" />
                </div>
              </div>

              <div>
                <Label htmlFor="externalUrl">External URL</Label>
                <Input id="externalUrl" type="url" value={externalUrl} onChange={(e) => setExternalUrl(e.target.value)} placeholder="https://gumroad.com/l/my-product" required />
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={submitting}>
                  {submitting ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</>
                  ) : (
                    <><Save className="mr-2 h-4 w-4" />{editingId ? "Update Product" : "Create Product"}</>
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
        <div className="mt-8 text-center text-papyrus-dim">Loading products...</div>
      ) : commodities.length === 0 ? (
        <div className="mt-8 text-center text-papyrus-dim">No products yet. Add one above.</div>
      ) : (
        <div className="mt-8 space-y-4">
          {commodities.map((commodity) => (
            <Card key={commodity.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-bold text-papyrus">{commodity.title}</h3>
                      <span className="rounded-full bg-papyrus-dim/20 px-2 py-0.5 text-xs text-papyrus-dim">
                        {commodity.category}
                      </span>
                      {commodity.badge && (
                        <span className="rounded-full bg-gold/20 px-2 py-0.5 text-xs text-gold-bright">
                          {commodity.badge}
                        </span>
                      )}
                      {!commodity.isActive && (
                        <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-xs text-red-400">
                          Inactive
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-papyrus-dim">{commodity.description}</p>
                    <p className="mt-1 text-sm font-bold text-gold-bright">
                      {commodity.currency} {commodity.price.toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(commodity)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        commodity.isActive ? "bg-teal" : "bg-papyrus-dim/30"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          commodity.isActive ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                    <Button variant="ghost" size="sm" onClick={() => startEdit(commodity)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(commodity.id, commodity.title)}
                      disabled={deletingId === commodity.id}
                    >
                      {deletingId === commodity.id ? (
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
