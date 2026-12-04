"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  Building2,
  Check,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  FileText,
  ImageIcon,
  Plus,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { adminFetch } from "@/lib/adminApi";

export interface RefOption {
  id: number;
  name: string;
}

export interface AmenityOption {
  id: number;
  name: string;
  slug?: string;
  category?: string;
  icon?: string | null;
}

export interface MediaItem {
  id: number;
  url: string;
  media_type: string;
  is_primary: boolean;
}

export interface SpecRow {
  label: string;
  value: string;
}

export interface AdminProperty {
  id: number;
  title: string;
  slug: string;
  purpose: string;
  category?: string;
  property_type_id: number;
  locality?: string;
  location_id: number;
  builder_id?: number | null;
  project_id?: number | null;
  price?: number | null;
  price_display: string;
  bhk: string;
  area_sqft: number;
  carpet_area_sqft?: number | null;
  availability: string;
  featured: boolean;
  published: boolean;
  rera_number?: string | null;
  hero_image?: string | null;
  verification_status?: string;
  requires_verification_fields?: string[];
  summary?: string;
  description?: string;
  specifications?: SpecRow[];
  amenities?: string[];
  amenity_ids?: number[];
  media_items?: MediaItem[];
}

interface PropertyWizardModalProps {
  open: boolean;
  editing: AdminProperty | null;
  locations: RefOption[];
  types: RefOption[];
  builders: RefOption[];
  projects: RefOption[];
  amenities: AmenityOption[];
  onAmenityCreated: (amenity: AmenityOption) => void;
  onClose: () => void;
  onSaved: () => void;
}

const STEPS = [
  { id: 1, title: "Property Details", short: "Details", icon: Building2 },
  { id: 2, title: "Property Amenities", short: "Amenities", icon: CheckSquare },
  { id: 3, title: "Property Photos", short: "Photos", icon: ImageIcon },
  { id: 4, title: "Other Info & Publish", short: "Other Info", icon: FileText },
] as const;

export function PropertyWizardModal({
  open,
  editing,
  locations,
  types,
  builders,
  projects,
  amenities,
  onAmenityCreated,
  onClose,
  onSaved,
}: PropertyWizardModalProps) {
  const baseId = useId();
  const stepHeadingRef = useRef<HTMLHeadingElement | null>(null);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState<number>(editing ? 4 : 1);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Step 1: Core property details
  const [title, setTitle] = useState(editing?.title ?? "");
  const [purpose, setPurpose] = useState(editing?.purpose ?? "sale");
  const [propertyTypeId, setPropertyTypeId] = useState(
    String(editing?.property_type_id ?? types[0]?.id ?? "")
  );
  const [locationId, setLocationId] = useState(
    String(editing?.location_id ?? locations[0]?.id ?? "")
  );
  const [builderId, setBuilderId] = useState(
    editing ? (editing.builder_id ? String(editing.builder_id) : "") : builders[0]?.id ? String(builders[0].id) : ""
  );
  const [projectId, setProjectId] = useState(
    editing?.project_id ? String(editing.project_id) : ""
  );
  const [bhk, setBhk] = useState(editing?.bhk ?? "4 BHK");
  const [areaSqft, setAreaSqft] = useState(
    editing?.area_sqft ? String(editing.area_sqft) : ""
  );
  const [carpetAreaSqft, setCarpetAreaSqft] = useState(
    editing?.carpet_area_sqft ? String(editing.carpet_area_sqft) : ""
  );
  const [price, setPrice] = useState(editing?.price ? String(editing.price) : "");
  const [priceDisplay, setPriceDisplay] = useState(editing?.price_display ?? "");
  const [availabilityStatus, setAvailabilityStatus] = useState(
    editing?.availability ?? "available"
  );
  const [summary, setSummary] = useState(editing?.summary ?? "");

  // Step 2: Amenities
  const [selectedAmenityIds, setSelectedAmenityIds] = useState<number[]>(() => {
    if (!editing) return [];
    if (editing.amenity_ids && editing.amenity_ids.length > 0) return editing.amenity_ids;
    return amenities
      .filter((a) => (editing.amenities ?? []).includes(a.name))
      .map((a) => a.id);
  });
  const [amenitySearch, setAmenitySearch] = useState("");
  const [newAmenityName, setNewAmenityName] = useState("");
  const [addingAmenity, setAddingAmenity] = useState(false);

  // Step 3: Photos
  const [existingMedia, setExistingMedia] = useState<MediaItem[]>(() =>
    editing ? (editing.media_items ?? []).filter((m) => m.media_type === "image") : []
  );
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [primaryNewIndex, setPrimaryNewIndex] = useState<number>(0);
  const [heroImageUrl, setHeroImageUrl] = useState(editing?.hero_image ?? "");

  // Step 4: Other relevant information
  const [reraNumber, setReraNumber] = useState(editing?.rera_number ?? "");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [specifications, setSpecifications] = useState<SpecRow[]>(() => {
    if (editing?.specifications && editing.specifications.length > 0) {
      return editing.specifications;
    }
    return [
      { label: "Orientation", value: "" },
      { label: "Parking Allocation", value: "" },
    ];
  });
  const [isPublished, setIsPublished] = useState(editing ? Boolean(editing.published) : true);
  const [isFeatured, setIsFeatured] = useState(editing ? Boolean(editing.featured) : false);

  // Create & revoke preview URLs cleanly
  const filePreviews = useMemo(
    () => selectedFiles.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [selectedFiles]
  );

  useEffect(() => {
    return () => {
      filePreviews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [filePreviews]);

  // Escape key closes modal
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, saving, onClose]);

  const moveStepFocus = () => {
    requestAnimationFrame(() => {
      stepHeadingRef.current?.focus();
    });
  };

  const validateStepOne = (): boolean => {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = "Property title is required.";
    if (!propertyTypeId) errs.propertyTypeId = "Select a property type.";
    if (!locationId) errs.locationId = "Select an Ahmedabad locality.";
    if (!areaSqft || Number(areaSqft) < 50) {
      errs.areaSqft = "Enter a valid area (minimum 50 sq.ft.).";
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setErrorMsg("Please complete the required property details before continuing.");
      return false;
    }
    setErrorMsg(null);
    return true;
  };

  const goToStep = (target: 1 | 2 | 3 | 4) => {
    if (target > step && step === 1 && !validateStepOne()) return;
    setErrorMsg(null);
    setStep(target);
    setMaxVisitedStep((prev) => Math.max(prev, target));
    moveStepFocus();
  };

  const handleNext = () => {
    if (step === 1 && !validateStepOne()) return;
    if (step < 4) {
      const next = (step + 1) as 1 | 2 | 3 | 4;
      setErrorMsg(null);
      setStep(next);
      setMaxVisitedStep((prev) => Math.max(prev, next));
      moveStepFocus();
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setErrorMsg(null);
      setStep((step - 1) as 1 | 2 | 3 | 4);
      moveStepFocus();
    }
  };

  const toggleAmenity = (id: number) => {
    setSelectedAmenityIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddCustomAmenity = async () => {
    const clean = newAmenityName.trim();
    if (!clean) return;
    setAddingAmenity(true);
    setErrorMsg(null);
    try {
      const res = await adminFetch<{ data: AmenityOption }>("/admin/amenities", {
        method: "POST",
        body: JSON.stringify({ name: clean, category: "custom" }),
      });
      onAmenityCreated(res.data);
      setSelectedAmenityIds((prev) =>
        prev.includes(res.data.id) ? prev : [...prev, res.data.id]
      );
      setNewAmenityName("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not add custom amenity.");
    } finally {
      setAddingAmenity(false);
    }
  };

  const handleRemoveExistingPhoto = async (mediaId: number) => {
    try {
      await adminFetch(`/admin/media/${mediaId}`, { method: "DELETE" });
      setExistingMedia((prev) => prev.filter((m) => m.id !== mediaId));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unable to remove photo.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStepOne()) {
      setStep(1);
      moveStepFocus();
      return;
    }

    setSaving(true);
    setErrorMsg(null);

    try {
      const cleanSpecs = specifications
        .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
        .filter((s) => s.label && s.value);

      const payload = {
        title: title.trim(),
        purpose,
        property_type_id: Number(propertyTypeId),
        location_id: Number(locationId),
        builder_id: builderId ? Number(builderId) : null,
        project_id: projectId ? Number(projectId) : null,
        price: price ? Number(price) : null,
        price_display: priceDisplay.trim() || null,
        bhk: bhk.trim() || null,
        area_sqft: Number(areaSqft),
        carpet_area_sqft: carpetAreaSqft ? Number(carpetAreaSqft) : null,
        availability_status: availabilityStatus,
        is_published: isPublished,
        is_featured: isFeatured,
        rera_number: reraNumber.trim() || null,
        hero_image_url: heroImageUrl.trim() || null,
        summary: summary.trim() || null,
        description: description.trim() || null,
        specifications: cleanSpecs,
        amenity_ids: selectedAmenityIds,
      };

      let savedId = editing?.id;
      if (editing) {
        await adminFetch(`/admin/properties/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        const created = await adminFetch<{ data: { id: number } }>("/admin/properties", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        savedId = created.data.id;
      }

      if (savedId && selectedFiles.length > 0) {
        // Upload primary selected file first if no existing primary image
        const orderedFiles = [
          ...selectedFiles.filter((_, idx) => idx === primaryNewIndex),
          ...selectedFiles.filter((_, idx) => idx !== primaryNewIndex),
        ];

        for (let i = 0; i < orderedFiles.length; i++) {
          const fd = new FormData();
          fd.append("file", orderedFiles[i]);
          fd.append("mediable_type", "property");
          fd.append("mediable_id", String(savedId));
          fd.append("media_type", "image");
          fd.append("title", orderedFiles[i].name);
          if (i === 0 && existingMedia.length === 0) {
            fd.append("is_primary", "1");
          }
          await adminFetch("/admin/media/upload", {
            method: "POST",
            body: fd,
          });
        }
      }

      onSaved();
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to save property. Please check inputs."
      );
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  const filteredAmenities = amenities.filter((a) =>
    a.name.toLowerCase().includes(amenitySearch.trim().toLowerCase())
  );

  const selectedLocationName =
    locations.find((l) => String(l.id) === locationId)?.name ?? "—";
  const selectedTypeName =
    types.find((t) => String(t.id) === propertyTypeId)?.name ?? "—";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${baseId}-modal-title`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-5 backdrop-blur-xs"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden border border-line bg-surface shadow-2xl">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between border-b border-line bg-canvas px-6 py-4">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
              Step {step} of 4 &bull; {STEPS[step - 1].title}
            </span>
            <h2 id={`${baseId}-modal-title`} className="font-editorial text-2xl font-medium">
              {editing ? `Edit Property: ${editing.title}` : "Add New Property"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close property form"
            className="flex h-9 w-9 items-center justify-center border border-line bg-surface text-ink hover:border-gold"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Stepper Progress Navigation */}
        <nav
          aria-label="Property creation progress"
          className="border-b border-line bg-surface px-4 py-3 sm:px-6"
        >
          <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {STEPS.map((s) => {
              const Icon = s.icon;
              const isCurrent = step === s.id;
              const isCompleted = step > s.id;
              const isReachable = s.id <= maxVisitedStep || editing !== null;

              return (
                <li key={s.id}>
                  <button
                    type="button"
                    disabled={!isReachable}
                    onClick={() => goToStep(s.id)}
                    aria-current={isCurrent ? "step" : undefined}
                    className={`flex w-full items-center gap-2.5 border px-3 py-2.5 text-left transition-colors ${
                      isCurrent
                        ? "border-gold bg-gold/12 text-ink"
                        : isCompleted
                        ? "border-emerald-600/35 bg-emerald-500/8 text-ink hover:border-gold"
                        : isReachable
                        ? "border-line bg-canvas/50 text-ink hover:border-gold"
                        : "cursor-not-allowed border-line/60 bg-canvas/30 text-muted opacity-65"
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center text-[11px] font-semibold ${
                        isCurrent
                          ? "bg-gold text-[#17191B]"
                          : isCompleted
                          ? "bg-emerald-600 text-white"
                          : "border border-line bg-surface text-muted"
                      }`}
                    >
                      {isCompleted ? <Check className="h-3.5 w-3.5" /> : s.id}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider truncate">
                        <Icon className="h-3 w-3 shrink-0 text-gold" aria-hidden="true" />
                        <span className="truncate">{s.short}</span>
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Scrollable Form Body */}
        <form
          onSubmit={handleSave}
          noValidate
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 overflow-y-auto p-6 space-y-6 text-sm">
            {errorMsg && (
              <div
                role="alert"
                className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300"
              >
                {errorMsg}
              </div>
            )}

            {/* STEP 1: PROPERTY DETAILS */}
            <div hidden={step !== 1} className="space-y-5">
              <div className="border-b border-line pb-2">
                <h3
                  ref={step === 1 ? stepHeadingRef : undefined}
                  tabIndex={-1}
                  className="font-editorial text-xl font-medium focus:outline-none"
                >
                  Step 1: Basic Property Details
                </h3>
                <p className="text-xs text-muted">
                  Enter core classification, location, dimensions, and pricing terms.
                </p>
              </div>

              <div>
                <label htmlFor={`${baseId}-title`} className="block text-xs font-semibold uppercase tracking-wider text-muted">
                  Property Title <span className="text-red-600">*</span>
                </label>
                <input
                  id={`${baseId}-title`}
                  required
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (fieldErrors.title) setFieldErrors((p) => ({ ...p, title: "" }));
                  }}
                  aria-invalid={Boolean(fieldErrors.title)}
                  placeholder="e.g., Ambli Travertine Courtyard Residence"
                  className="mt-1.5 h-11 w-full border border-line bg-canvas px-3 text-sm focus:border-gold focus:outline-none"
                />
                {fieldErrors.title && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.title}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor={`${baseId}-purpose`} className="block text-xs font-semibold uppercase tracking-wider text-muted">
                    Purpose <span className="text-red-600">*</span>
                  </label>
                  <select
                    id={`${baseId}-purpose`}
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    className="mt-1.5 h-11 w-full border border-line bg-canvas px-3 text-sm focus:border-gold focus:outline-none"
                  >
                    <option value="sale">Sale / Acquisition</option>
                    <option value="rent">Rent / Executive Lease</option>
                    <option value="commercial">Commercial</option>
                  </select>
                </div>

                <div>
                  <label htmlFor={`${baseId}-type`} className="block text-xs font-semibold uppercase tracking-wider text-muted">
                    Property Type <span className="text-red-600">*</span>
                  </label>
                  <select
                    id={`${baseId}-type`}
                    value={propertyTypeId}
                    onChange={(e) => {
                      setPropertyTypeId(e.target.value);
                      if (fieldErrors.propertyTypeId) {
                        setFieldErrors((p) => ({ ...p, propertyTypeId: "" }));
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.propertyTypeId)}
                    className="mt-1.5 h-11 w-full border border-line bg-canvas px-3 text-sm focus:border-gold focus:outline-none"
                  >
                    <option value="">Select type...</option>
                    {types.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.propertyTypeId && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.propertyTypeId}</p>
                  )}
                </div>

                <div>
                  <label htmlFor={`${baseId}-location`} className="block text-xs font-semibold uppercase tracking-wider text-muted">
                    Locality <span className="text-red-600">*</span>
                  </label>
                  <select
                    id={`${baseId}-location`}
                    value={locationId}
                    onChange={(e) => {
                      setLocationId(e.target.value);
                      if (fieldErrors.locationId) {
                        setFieldErrors((p) => ({ ...p, locationId: "" }));
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.locationId)}
                    className="mt-1.5 h-11 w-full border border-line bg-canvas px-3 text-sm focus:border-gold focus:outline-none"
                  >
                    <option value="">Select locality...</option>
                    {locations.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.locationId && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.locationId}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor={`${baseId}-builder`} className="block text-xs font-semibold uppercase tracking-wider text-muted">
                    Developer / Builder
                  </label>
                  <select
                    id={`${baseId}-builder`}
                    value={builderId}
                    onChange={(e) => setBuilderId(e.target.value)}
                    className="mt-1.5 h-11 w-full border border-line bg-canvas px-3 text-sm focus:border-gold focus:outline-none"
                  >
                    <option value="">None / Independent Owner</option>
                    {builders.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor={`${baseId}-project`} className="block text-xs font-semibold uppercase tracking-wider text-muted">
                    Linked Project (Optional)
                  </label>
                  <select
                    id={`${baseId}-project`}
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="mt-1.5 h-11 w-full border border-line bg-canvas px-3 text-sm focus:border-gold focus:outline-none"
                  >
                    <option value="">Standalone Listing</option>
                    {projects.map((proj) => (
                      <option key={proj.id} value={proj.id}>
                        {proj.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor={`${baseId}-bhk`} className="block text-xs font-semibold uppercase tracking-wider text-muted">
                    Configuration / BHK
                  </label>
                  <input
                    id={`${baseId}-bhk`}
                    value={bhk}
                    onChange={(e) => setBhk(e.target.value)}
                    placeholder="4 BHK / Grade-A Plate"
                    className="mt-1.5 h-11 w-full border border-line bg-canvas px-3 text-sm focus:border-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor={`${baseId}-area`} className="block text-xs font-semibold uppercase tracking-wider text-muted">
                    Super Built-Up Area (sq.ft.) <span className="text-red-600">*</span>
                  </label>
                  <input
                    id={`${baseId}-area`}
                    required
                    type="number"
                    min={50}
                    value={areaSqft}
                    onChange={(e) => {
                      setAreaSqft(e.target.value);
                      if (fieldErrors.areaSqft) setFieldErrors((p) => ({ ...p, areaSqft: "" }));
                    }}
                    aria-invalid={Boolean(fieldErrors.areaSqft)}
                    placeholder="4850"
                    className="mt-1.5 h-11 w-full border border-line bg-canvas px-3 text-sm focus:border-gold focus:outline-none"
                  />
                  {fieldErrors.areaSqft && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.areaSqft}</p>
                  )}
                </div>

                <div>
                  <label htmlFor={`${baseId}-carpet`} className="block text-xs font-semibold uppercase tracking-wider text-muted">
                    Carpet Area (sq.ft.)
                  </label>
                  <input
                    id={`${baseId}-carpet`}
                    type="number"
                    min={50}
                    value={carpetAreaSqft}
                    onChange={(e) => setCarpetAreaSqft(e.target.value)}
                    placeholder="3200"
                    className="mt-1.5 h-11 w-full border border-line bg-canvas px-3 text-sm focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor={`${baseId}-price`} className="block text-xs font-semibold uppercase tracking-wider text-muted">
                    Price (INR Numeric)
                  </label>
                  <input
                    id={`${baseId}-price`}
                    type="number"
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="54000000"
                    className="mt-1.5 h-11 w-full border border-line bg-canvas px-3 text-sm focus:border-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor={`${baseId}-price-display`} className="block text-xs font-semibold uppercase tracking-wider text-muted">
                    Price Display Label
                  </label>
                  <input
                    id={`${baseId}-price-display`}
                    value={priceDisplay}
                    onChange={(e) => setPriceDisplay(e.target.value)}
                    placeholder="₹5.40 Cr or Price on Request"
                    className="mt-1.5 h-11 w-full border border-line bg-canvas px-3 text-sm focus:border-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor={`${baseId}-availability`} className="block text-xs font-semibold uppercase tracking-wider text-muted">
                    Availability Status
                  </label>
                  <select
                    id={`${baseId}-availability`}
                    value={availabilityStatus}
                    onChange={(e) => setAvailabilityStatus(e.target.value)}
                    className="mt-1.5 h-11 w-full border border-line bg-canvas px-3 text-sm focus:border-gold focus:outline-none"
                  >
                    <option value="available">Available</option>
                    <option value="pre-launch">Pre-Launch</option>
                    <option value="lease-ready">Lease Ready</option>
                    <option value="reserved">Reserved</option>
                    <option value="sold">Sold</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor={`${baseId}-summary`} className="block text-xs font-semibold uppercase tracking-wider text-muted">
                  Short Editorial Summary
                </label>
                <textarea
                  id={`${baseId}-summary`}
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Concise highlight shown on property cards and overview..."
                  className="mt-1.5 w-full border border-line bg-canvas p-3 text-sm focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            {/* STEP 2: PROPERTY AMENITIES */}
            <div hidden={step !== 2} className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-2">
                <div>
                  <h3
                    ref={step === 2 ? stepHeadingRef : undefined}
                    tabIndex={-1}
                    className="font-editorial text-xl font-medium focus:outline-none"
                  >
                    Step 2: Property Amenities
                  </h3>
                  <p className="text-xs text-muted">
                    Select all applicable amenities or add custom property features.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 bg-gold/15 px-3 py-1 text-xs font-semibold text-ink">
                  <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  {selectedAmenityIds.length} selected
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <input
                  type="search"
                  value={amenitySearch}
                  onChange={(e) => setAmenitySearch(e.target.value)}
                  placeholder="Filter amenities..."
                  aria-label="Filter amenities"
                  className="h-10 min-w-[220px] flex-1 border border-line bg-canvas px-3 text-sm focus:border-gold focus:outline-none"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedAmenityIds(amenities.map((a) => a.id))}
                    className="border border-line px-3 py-1.5 text-xs font-medium uppercase hover:border-gold"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedAmenityIds([])}
                    className="border border-line px-3 py-1.5 text-xs font-medium uppercase hover:border-gold"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <fieldset>
                <legend className="sr-only">Select property amenities</legend>
                {filteredAmenities.length === 0 ? (
                  <p className="border border-dashed border-line p-6 text-center text-xs text-muted">
                    No matching amenities found. Add a custom amenity below.
                  </p>
                ) : (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {filteredAmenities.map((amenity) => {
                      const checked = selectedAmenityIds.includes(amenity.id);
                      const checkId = `${baseId}-amenity-${amenity.id}`;
                      return (
                        <label
                          key={amenity.id}
                          htmlFor={checkId}
                          className={`flex min-h-12 cursor-pointer items-center gap-3 border px-3.5 py-2.5 transition-colors ${
                            checked
                              ? "border-gold bg-gold/10 font-medium text-ink"
                              : "border-line bg-canvas/50 text-ink hover:border-gold/60"
                          }`}
                        >
                          <input
                            id={checkId}
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAmenity(amenity.id)}
                            className="h-4 w-4 accent-[#C6A46B]"
                          />
                          <span className="text-sm">{amenity.name}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </fieldset>

              {/* Add Custom Amenity */}
              <div className="border border-line bg-canvas p-4">
                <label
                  htmlFor={`${baseId}-custom-amenity`}
                  className="block text-xs font-semibold uppercase tracking-wider text-muted"
                >
                  Add Custom Amenity
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  <input
                    id={`${baseId}-custom-amenity`}
                    type="text"
                    value={newAmenityName}
                    onChange={(e) => setNewAmenityName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddCustomAmenity();
                      }
                    }}
                    placeholder="e.g., Private Plunge Pool, Home Theatre..."
                    className="h-10 flex-1 min-w-[200px] border border-line bg-surface px-3 text-sm focus:border-gold focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={addingAmenity || !newAmenityName.trim()}
                    onClick={handleAddCustomAmenity}
                    className="inline-flex h-10 items-center gap-1.5 bg-gold px-4 text-xs font-semibold uppercase tracking-wider text-[#17191B] hover:bg-gold-hover disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{addingAmenity ? "Adding..." : "Add Amenity"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* STEP 3: PROPERTY PHOTOS */}
            <div hidden={step !== 3} className="space-y-5">
              <div className="border-b border-line pb-2">
                <h3
                  ref={step === 3 ? stepHeadingRef : undefined}
                  tabIndex={-1}
                  className="font-editorial text-xl font-medium focus:outline-none"
                >
                  Step 3: Property Photos &amp; Media
                </h3>
                <p className="text-xs text-muted">
                  Upload high-resolution architectural photographs and choose the primary cover image.
                </p>
              </div>

              <div className="border border-dashed border-gold/60 bg-canvas p-6 text-center">
                <Upload className="mx-auto h-7 w-7 text-gold" aria-hidden="true" />
                <p className="mt-2 text-sm font-medium">
                  Upload Property Photographs (JPG, PNG, WebP)
                </p>
                <p className="mt-1 text-xs text-muted">
                  Select multiple images at once. Click the star button on any queued photo to mark it as primary.
                </p>
                <label className="mt-4 inline-flex cursor-pointer items-center gap-2 bg-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#17191B] hover:bg-gold-hover">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Select Photos</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(e) => {
                      const files = Array.from(e.target.files ?? []);
                      if (files.length > 0) {
                        setSelectedFiles((prev) => [...prev, ...files]);
                      }
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>

              {(existingMedia.length > 0 || filePreviews.length > 0) && (
                <div className="space-y-3">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Gallery ({existingMedia.length + filePreviews.length} photos)
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {existingMedia.map((m) => (
                      <div
                        key={m.id}
                        className="group relative aspect-[4/3] overflow-hidden border border-line bg-surface"
                      >
                        <img src={m.url} alt="Existing property" className="h-full w-full object-cover" />
                        {m.is_primary && (
                          <span className="absolute left-1.5 top-1.5 bg-gold px-2 py-0.5 text-[10px] font-semibold uppercase text-[#17191B]">
                            Primary
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveExistingPhoto(m.id)}
                          aria-label="Delete existing photo"
                          className="absolute right-1.5 top-1.5 bg-black/75 p-1.5 text-white hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}

                    {filePreviews.map((item, idx) => {
                      const isPrimary = existingMedia.length === 0 && idx === primaryNewIndex;
                      return (
                        <div
                          key={`${item.file.name}-${idx}`}
                          className={`relative aspect-[4/3] overflow-hidden border bg-surface ${
                            isPrimary ? "border-2 border-gold" : "border-line"
                          }`}
                        >
                          <img
                            src={item.url}
                            alt={item.file.name}
                            className="h-full w-full object-cover"
                          />
                          {isPrimary ? (
                            <span className="absolute left-1.5 top-1.5 bg-gold px-2 py-0.5 text-[10px] font-semibold uppercase text-[#17191B]">
                              Primary
                            </span>
                          ) : (
                            existingMedia.length === 0 && (
                              <button
                                type="button"
                                onClick={() => setPrimaryNewIndex(idx)}
                                title="Set as primary cover photo"
                                className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 bg-black/70 px-2 py-0.5 text-[10px] uppercase text-white hover:bg-gold hover:text-[#17191B]"
                              >
                                <Star className="h-3 w-3" />
                                <span>Primary</span>
                              </button>
                            )
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedFiles((prev) => prev.filter((_, i) => i !== idx));
                              if (primaryNewIndex >= idx && primaryNewIndex > 0) {
                                setPrimaryNewIndex((p) => Math.max(0, p - 1));
                              }
                            }}
                            aria-label={`Remove ${item.file.name}`}
                            className="absolute right-1.5 top-1.5 bg-black/75 p-1.5 text-white hover:text-red-400"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor={`${baseId}-hero-url`}
                  className="block text-xs font-semibold uppercase tracking-wider text-muted"
                >
                  Fallback Hero Image URL (Optional)
                </label>
                <input
                  id={`${baseId}-hero-url`}
                  type="text"
                  value={heroImageUrl}
                  onChange={(e) => setHeroImageUrl(e.target.value)}
                  placeholder="/images/hero-architecture.jpg or https://..."
                  className="mt-1.5 h-10 w-full border border-line bg-canvas px-3 text-sm focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            {/* STEP 4: OTHER RELEVANT INFORMATION & REVIEW */}
            <div hidden={step !== 4} className="space-y-5">
              <div className="border-b border-line pb-2">
                <h3
                  ref={step === 4 ? stepHeadingRef : undefined}
                  tabIndex={-1}
                  className="font-editorial text-xl font-medium focus:outline-none"
                >
                  Step 4: Other Relevant Information &amp; Review
                </h3>
                <p className="text-xs text-muted">
                  Add RERA compliance details, full description, specifications, and publication settings.
                </p>
              </div>

              <div>
                <label htmlFor={`${baseId}-rera`} className="block text-xs font-semibold uppercase tracking-wider text-muted">
                  GUJRERA Registration Number
                </label>
                <input
                  id={`${baseId}-rera`}
                  value={reraNumber}
                  onChange={(e) => setReraNumber(e.target.value)}
                  placeholder="PR/GJ/AHMEDABAD/AHMEDABAD CITY/AUDA/RAA..."
                  className="mt-1.5 h-11 w-full border border-line bg-canvas px-3 text-sm focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor={`${baseId}-description`} className="block text-xs font-semibold uppercase tracking-wider text-muted">
                  Full Architectural Description
                </label>
                <textarea
                  id={`${baseId}-description`}
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe spatial design, natural light, neighborhood advantages, and finish quality..."
                  className="mt-1.5 w-full border border-line bg-canvas p-3 text-sm focus:border-gold focus:outline-none"
                />
              </div>

              {/* Specifications Dynamic Rows */}
              <div className="space-y-3 border border-line bg-canvas p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Key Specifications
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSpecifications((prev) => [...prev, { label: "", value: "" }])
                    }
                    className="inline-flex items-center gap-1 border border-gold/60 bg-surface px-3 py-1 text-xs font-semibold uppercase text-gold hover:bg-gold hover:text-[#17191B]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Row</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {specifications.map((spec, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2">
                      <input
                        type="text"
                        value={spec.label}
                        onChange={(e) =>
                          setSpecifications((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, label: e.target.value } : row
                            )
                          )
                        }
                        placeholder="Label (e.g., Possession)"
                        aria-label={`Specification ${idx + 1} label`}
                        className="col-span-5 h-10 border border-line bg-surface px-3 text-xs focus:border-gold focus:outline-none"
                      />
                      <input
                        type="text"
                        value={spec.value}
                        onChange={(e) =>
                          setSpecifications((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, value: e.target.value } : row
                            )
                          )
                        }
                        placeholder="Value (e.g., Ready to Move)"
                        aria-label={`Specification ${idx + 1} value`}
                        className="col-span-6 h-10 border border-line bg-surface px-3 text-xs focus:border-gold focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setSpecifications((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label={`Remove specification row ${idx + 1}`}
                        className="col-span-1 flex h-10 items-center justify-center border border-line bg-surface text-red-600 hover:border-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Visibility Flags */}
              <div className="flex flex-wrap items-center gap-6 border border-line bg-canvas/50 p-4">
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="h-4 w-4 accent-[#C6A46B]"
                  />
                  <span>Published (uncheck to save as Draft)</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="h-4 w-4 accent-[#C6A46B]"
                  />
                  <span>Featured Listing</span>
                </label>
              </div>

              {/* Compact Summary Preview */}
              <div className="border border-gold/40 bg-gold/8 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                  Ready to Save — Summary
                </div>
                <dl className="mt-2.5 grid gap-2 text-xs sm:grid-cols-3">
                  <div>
                    <dt className="text-muted">Property</dt>
                    <dd className="font-semibold truncate">{title || "Untitled"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Type &amp; Locality</dt>
                    <dd className="font-medium truncate">
                      {selectedTypeName} &bull; {selectedLocationName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Attachments</dt>
                    <dd className="font-medium">
                      {selectedAmenityIds.length} amenities &bull;{" "}
                      {existingMedia.length + selectedFiles.length} photos
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          {/* Sticky Footer Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-canvas px-6 py-4">
            <div>
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={saving}
                  className="inline-flex h-10 items-center gap-1.5 border border-line bg-surface px-4 text-xs font-semibold uppercase tracking-wider hover:border-gold"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Previous</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  disabled={saving}
                  className="inline-flex h-10 items-center border border-line bg-surface px-4 text-xs font-semibold uppercase tracking-wider hover:border-gold"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              {step < 4 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex h-10 items-center gap-1.5 bg-gold px-5 text-xs font-semibold uppercase tracking-wider text-[#17191B] hover:bg-gold-hover"
                >
                  <span>Next: {STEPS.find((s) => s.id === step + 1)?.short ?? "Next"}</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-10 items-center gap-2 bg-gold px-6 text-xs font-semibold uppercase tracking-wider text-[#17191B] hover:bg-gold-hover disabled:opacity-60"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {saving
                      ? "Saving & Uploading..."
                      : editing
                      ? "Update Property"
                      : "Save Property"}
                  </span>
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
