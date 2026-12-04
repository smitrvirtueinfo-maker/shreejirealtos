# Shreeji Realtors — Existing Website Data Import Summary

**Source:** `https://shreejirealtors.com/`  
**Importer:** `Database\Seeders\ExistingWebsiteDataSeeder`  
**Default Publication Policy:** All extracted properties and builder partners are imported as **unpublished drafts** (`is_published = false`, `verification_status = 'pending_verification'`) and require explicit administrator approval in the Admin Panel before appearing on the public website.

---

## 1. Import Counts

| Module | Imported Count | Status |
| :--- | :---: | :--- |
| Company & Contact Records (`brand_contact`, `company_details`, `office_hours`) | **3** | Verified |
| CMS Content Pages & Sections (`about_page`, `business_services`, `homepage_statistics`, `homepage_banners`, `privacy_policy`, `terms_of_service`, `footer_and_social`) | **7** | Editable in Admin CMS (`business_services` verified; 6 pending admin copy review) |
| Property Search Categories (`property_types`) | **11** | Active |
| Extracted Property Records (`properties`) | **9** | **Unpublished Drafts (`pending_verification`)** |
| Builder Partners (`builders`) | **15** (12 named partners + 3 property-referenced builders) | **Unpublished (`pending_verification`)** |

---

## 2. Extracted Property Inventory (All Unpublished Drafts)

1. **Armonia Sky** — 3 BHK, Shela, `₹50.04L–₹66.60L`, `1,390–1,850 sq.ft`, Divyam Procon (`New Launch`)
2. **Good Earth** — 3 BHK, Bopal, `₹49.61L–₹70.11L`, `1,210–1,710 sq.ft`, Resset Group (`New Launch`)
3. **Sacred Shivansh** — 3 BHK, Shela, `₹49.14L–₹68.64L`, `1,260–1,760 sq.ft`, Sacred Nine Group (`New Launch`)
4. **Sheladiya Eris** — 3 BHK, Shela, `₹44.85L–₹58.70L`, `1,150–1,505 sq.ft`, Sheladiya Group (`Ready to Move`)
5. **Samtej Height** — 4 BHK, VIP Road, `₹1.72 Cr`, `3,825 sq.ft`, Samasti Group (`New Launch`)
6. **Shivana Aresta** — 3 BHK, South Bopal, `₹41.14L`, `968 sq.ft`, Shivana Group (`New Launch`)
7. **Marvella** — 3 BHK, Shela, `₹67.76L`, `1,760 sq.ft`, Avyanna Realty (`New Launch`)
8. **Adhvan Shine** — 3 BHK, Bopal, `₹66L–₹70L`, `1,650–1,750 sq.ft`, Aadhvan Group (`Ready to Move`)
9. **Happy Skyside** — 3 BHK, Ghuma, `₹74L`, `1,850 sq.ft`, Happy Group (`New Launch`)

---

## 3. Fields Requiring Administrator Verification
Every extracted property explicitly flags the following fields in `requires_verification_fields` (and none were invented):
- `price` (confirm live unit pricing & floor-rise/PLC charges)
- `availability_status` (confirm current `New Launch` / `Ready to Move` inventory status)
- `description` (missing in source listing)
- `images` (no developer-approved gallery images imported)
- `rera_number` (GUJRERA registration ID pending)
- `possession_date` (missing in source listing)
- `amenities` (missing in source listing)
- `coordinates` (`latitude` / `longitude` pending)

For Builder Partners:
- All **12 named partners** (`Aadhvan Group`, `Avyanna Realty`, `Brothers Group`, `Dev Life Space`, `Divine Group`, `Divyam Procon`, `Happy Group`, `Kavisha Group`, `Mansi Group`, `Rashmi Group`, `Resset Group`, `Sacred Nine Group`) require logo upload, RERA ID, contact info, and approval.
- The source website claims **18+ partners**; the remaining un-named partners were **not** invented.
