# Shreeji Realtors — Admin & Enterprise CRM Documentation

## Overview
The standalone Admin & CRM application lives in `admin/` (`admin.shreejirealtors.com`) and connects directly to the Laravel `/api/v1/admin/*` endpoints using Sanctum Bearer tokens and granular role-based permissions.

## Modules Implemented
1. **Executive Dashboard (`/`)** — Live MySQL KPIs, Lead Source / Monthly Inquiry / Property Category charts, Recent Inquiries, Upcoming Site Visits, and Audit Log feed.
2. **Properties (`/properties`)** — Create, Edit, Delete, Publish/Draft toggle, Featured toggle, Preview link, and filters.
3. **Projects & Units (`/projects`)** — Project -> Building -> Floor -> Unit hierarchy with Bulk Unit Creation and live availability toggling.
4. **Builders (`/builders`)** — Verified builder profiles and RERA registration numbers.
5. **Lead CRM (`/crm`)** — 7-stage Kanban board + Table view, executive assignment, internal notes, follow-up reminders, call logging, WhatsApp/Email actions, and CSV export.
6. **Customers (`/customers`)** — Client directory with 360° profile modal (inquiries, favorites, site visits).
7. **Site Visits (`/site-visits`)** — Appointment listing, confirmation, cancellation, and reminder tracking.
8. **CMS (`/cms`)** — Homepage Hero & Sections, Blog Posts, and Testimonials publishing.
9. **Media Library (`/media`)** — Upload & manage Images, Videos, PDFs, Floor Plans, GLB/GLTF 3D models, and Panoramas.
10. **SEO Manager (`/seo`)** — Meta titles, descriptions, slugs, canonical URLs, and indexing status.
11. **Roles & Permissions (`/roles`)** — RBAC matrix for `Super Admin`, `Admin`, `Property Manager`, `Sales Executive`, and `Content Manager`.
12. **System Settings (`/settings`)** — Company details, WhatsApp/phone, and storage configuration (sensitive credentials masked).

## Running the Admin App
```bash
cd admin
npm run dev -- -p 3001
```
Set `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api/v1` in `admin/.env.local`.
