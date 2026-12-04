"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Plus, Trash2, Edit3, Eye, Star, Globe } from "lucide-react";
import { adminFetch } from "@/lib/adminApi";
import {
  PropertyWizardModal,
  type AdminProperty,
  type AmenityOption,
  type RefOption,
} from "@/components/PropertyWizardModal";

export default function AdminPropertiesPage() {
  const [items, setItems] = useState<AdminProperty[]>([]);
  const [locations, setLocations] = useState<RefOption[]>([]);
  const [types, setTypes] = useState<RefOption[]>([]);
  const [builders, setBuilders] = useState<RefOption[]>([]);
  const [projects, setProjects] = useState<RefOption[]>([]);
  const [amenities, setAmenities] = useState<AmenityOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [purposeFilter, setPurposeFilter] = useState("all");
  const [verificationFilter, setVerificationFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminProperty | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminProperty | null>(null);

  const loadData = useCallback(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (purposeFilter !== "all") params.set("purpose", purposeFilter);
    if (verificationFilter !== "all") params.set("verification_status", verificationFilter);
    adminFetch<{ data: AdminProperty[] }>(`/admin/properties?${params.toString()}`)
      .then((res) => setItems(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [query, purposeFilter, verificationFilter]);

  useEffect(() => {
    loadData();
    adminFetch<{ data: RefOption[] }>("/locations").then((r) => setLocations(r.data)).catch(() => {});
    adminFetch<{ data: RefOption[] }>("/property-types").then((r) => setTypes(r.data)).catch(() => {});
    adminFetch<{ data: RefOption[] }>("/admin/builders").then((r) => setBuilders(r.data)).catch(() => {});
    adminFetch<{ data: RefOption[] }>("/admin/projects").then((r) => setProjects(r.data)).catch(() => {});
    adminFetch<{ data: AmenityOption[] }>("/amenities").then((r) => setAmenities(r.data)).catch(() => {});
  }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (p: AdminProperty) => {
    setEditing(p);
    setModalOpen(true);
  };

  const handleTogglePublish = async (id: number) => {
    await adminFetch(`/admin/properties/${id}/toggle-publish`, { method: "PATCH" });
    loadData();
  };

  const handleToggleFeatured = async (id: number) => {
    await adminFetch(`/admin/properties/${id}/toggle-featured`, { method: "PATCH" });
    loadData();
  };

  const handleVerifyApprove = async (id: number, publish: boolean) => {
    await adminFetch(`/admin/properties/${id}/verify`, {
      method: "PATCH",
      body: JSON.stringify({
        verification_status: publish ? "published" : "verified",
        publish,
      }),
    });
    loadData();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await adminFetch(`/admin/properties/${deleteTarget.id}`, { method: "DELETE" });
    setDeleteTarget(null);
    loadData();
  };

  const publicUrl = process.env.NEXT_PUBLIC_PUBLIC_SITE_URL ?? "http://localhost:3000";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
            Inventory Management
          </span>
          <h1 className="font-editorial text-3xl font-medium">Properties</h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-gold px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#17191B] hover:bg-gold-hover"
        >
          <Plus className="h-4 w-4" />
          <span>Add Property</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 border border-line bg-surface p-4">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search title or slug..."
          className="h-10 min-w-[200px] flex-1 border border-line bg-canvas px-3 text-sm focus:border-gold focus:outline-none"
        />
        <select
          value={purposeFilter}
          onChange={(e) => setPurposeFilter(e.target.value)}
          className="h-10 border border-line bg-canvas px-3 text-sm focus:border-gold focus:outline-none"
        >
          <option value="all">All Purposes</option>
          <option value="sale">Sale</option>
          <option value="rent">Rent</option>
          <option value="commercial">Commercial</option>
        </select>
        <select
          value={verificationFilter}
          onChange={(e) => setVerificationFilter(e.target.value)}
          className="h-10 border border-line bg-canvas px-3 text-sm focus:border-gold focus:outline-none"
        >
          <option value="all">All Verification States</option>
          <option value="extracted">Extracted</option>
          <option value="pending_verification">Pending Verification</option>
          <option value="verified">Verified</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-canvas text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Locality</th>
              <th className="px-4 py-3">Purpose</th>
              <th className="px-4 py-3">Price (INR)</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted">
                  Loading properties...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted">
                  No properties found.
                </td>
              </tr>
            ) : (
              items.map((p) => (
                <tr key={p.id} className="hover:bg-canvas/50">
                  <td className="px-4 py-3.5">
                    <div className="font-medium">{p.title}</div>
                    <div className="text-xs text-muted">
                      {p.bhk} &bull; {p.area_sqft.toLocaleString()} sq.ft.
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs">{p.locality ?? "-"}</td>
                  <td className="px-4 py-3.5 text-xs uppercase">{p.purpose}</td>
                  <td className="px-4 py-3.5 text-xs font-medium">{p.price_display}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(p.id)}
                        className={`inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold uppercase ${
                          p.published
                            ? "bg-emerald-500/15 text-emerald-700"
                            : "bg-amber-500/15 text-amber-700"
                        }`}
                      >
                        <Globe className="h-3 w-3" />
                        {p.published ? "Published" : "Draft"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(p.id)}
                        aria-label="Toggle featured"
                        className={`p-1 ${p.featured ? "text-gold" : "text-muted"}`}
                      >
                        <Star className={`h-4 w-4 ${p.featured ? "fill-current" : ""}`} />
                      </button>
                      {p.verification_status === "pending_verification" ||
                      p.verification_status === "extracted" ? (
                        <button
                          type="button"
                          onClick={() => handleVerifyApprove(p.id, true)}
                          className="border border-gold/50 px-2 py-0.5 text-[10px] uppercase text-gold hover:bg-gold hover:text-[#17191B]"
                        >
                          Approve &amp; Publish
                        </button>
                      ) : null}
                    </div>
                    {p.verification_status && (
                      <div className="mt-1 text-[10px] uppercase tracking-wider text-muted">
                        {p.verification_status.replace("_", " ")}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex justify-end gap-2">
                      <a
                        href={`${publicUrl}/properties/${p.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Preview"
                        className="border border-line p-1.5 hover:border-gold"
                      >
                        <Eye className="h-4 w-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        aria-label="Edit"
                        className="border border-line p-1.5 hover:border-gold"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        aria-label="Delete"
                        className="border border-line p-1.5 text-red-600 hover:border-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 4-Step Property Wizard Modal */}
      {modalOpen && (
        <PropertyWizardModal
          key={editing ? `edit-${editing.id}` : "create-property"}
          open={modalOpen}
          editing={editing}
          locations={locations}
          types={types}
          builders={builders}
          projects={projects}
          amenities={amenities}
          onAmenityCreated={(created) =>
            setAmenities((prev) =>
              prev.some((a) => a.id === created.id)
                ? prev
                : [...prev, created].sort((a, b) => a.name.localeCompare(b.name))
            )
          }
          onClose={() => setModalOpen(false)}
          onSaved={loadData}
        />
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md border border-line bg-surface p-6">
            <h3 className="font-editorial text-2xl">Confirm Deletion</h3>
            <p className="mt-2 text-sm text-muted">
              Are you sure you want to delete <strong>{deleteTarget.title}</strong>?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="border border-line px-4 py-2 text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="bg-red-600 px-4 py-2 text-xs font-semibold uppercase text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
