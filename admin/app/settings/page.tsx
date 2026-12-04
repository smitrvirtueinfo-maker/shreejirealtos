"use client";

import React, { useEffect, useState } from "react";
import { adminFetch } from "@/lib/adminApi";

export default function AdminSettingsPage() {
  const [company, setCompany] = useState("Shreeji Realtors");
  const [address, setAddress] = useState(
    "Corporate Advisory Suite, Sindhu Bhavan Road, Bodakdev, Ahmedabad, Gujarat 380054"
  );
  const [phone, setPhone] = useState("+91 79 4000 1000");
  const [whatsapp, setWhatsapp] = useState("+91 98250 00000");
  const [email, setEmail] = useState("advisory@shreejirealtors.com");
  const [storageDriver, setStorageDriver] = useState("public");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    adminFetch<{ data: { key: string; value: Record<string, string> }[] }>("/admin/settings")
      .then((res) => {
        const contact = res.data.find((s) => s.key === "brand_contact")?.value;
        if (contact) {
          if (contact.company) setCompany(contact.company);
          if (contact.address) setAddress(contact.address);
          if (contact.phone) setPhone(contact.phone);
          if (contact.email) setEmail(contact.email);
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    await adminFetch("/admin/settings", {
      method: "PUT",
      body: JSON.stringify({
        key: "brand_contact",
        group: "contact",
        value: {
          company,
          address,
          phone,
          whatsapp,
          email,
          storage_driver: storageDriver,
        },
      }),
    });
    setSaved(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
          Configuration
        </span>
        <h1 className="font-editorial text-3xl font-medium">System Settings</h1>
      </div>

      {saved && (
        <div className="border border-gold/40 bg-gold/10 p-3 text-xs">
          System settings updated cleanly.
        </div>
      )}

      <form onSubmit={handleSave} className="max-w-2xl space-y-4 border border-line bg-surface p-6 text-sm">
        <div>
          <label className="block text-xs uppercase text-muted">Company Name</label>
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="mt-1 h-10 w-full border border-line bg-canvas px-3"
          />
        </div>
        <div>
          <label className="block text-xs uppercase text-muted">Office Address</label>
          <textarea
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="mt-1 w-full border border-line bg-canvas p-3"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs uppercase text-muted">Advisory Phone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 h-10 w-full border border-line bg-canvas px-3"
            />
          </div>
          <div>
            <label className="block text-xs uppercase text-muted">WhatsApp Number</label>
            <input
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="mt-1 h-10 w-full border border-line bg-canvas px-3"
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs uppercase text-muted">Advisory Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 h-10 w-full border border-line bg-canvas px-3"
            />
          </div>
          <div>
            <label className="block text-xs uppercase text-muted">Media Storage Driver</label>
            <select
              value={storageDriver}
              onChange={(e) => setStorageDriver(e.target.value)}
              className="mt-1 h-10 w-full border border-line bg-canvas px-3"
            >
              <option value="public">Local Public Storage</option>
              <option value="s3">S3-Compatible Object Storage</option>
            </select>
          </div>
        </div>
        <p className="text-xs text-muted">
          Sensitive SMTP &amp; S3 secrets are stored server-side and masked on all API responses.
        </p>
        <button
          type="submit"
          className="bg-gold px-5 py-2.5 text-xs font-semibold uppercase text-[#17191B]"
        >
          Save Settings
        </button>
      </form>
    </div>
  );
}
