<?php

namespace App\Services;

use App\Models\Property;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Str;

class PropertyService
{
    public function __construct(private readonly AuditLogService $auditLog) {}

    public function list(array $filters = [], int $perPage = 12): LengthAwarePaginator
    {
        $query = Property::query()
            ->with(['propertyType', 'location', 'builder', 'project', 'amenities', 'media', 'floorPlans'])
            ->where('is_published', true);

        $this->applyFilters($query, $filters);
        $this->applySorting($query, $filters['sort'] ?? 'latest');

        return $query->paginate(min(max($perPage, 1), 50));
    }

    public function featured(int $limit = 6)
    {
        return Property::query()
            ->with(['propertyType', 'location', 'builder', 'media'])
            ->where('is_published', true)
            ->where('is_featured', true)
            ->latest()
            ->limit($limit)
            ->get();
    }

    public function findBySlug(string $slug): Property
    {
        return Property::query()
            ->with([
                'propertyType',
                'location',
                'builder',
                'project',
                'unit',
                'amenities',
                'media',
                'floorPlans',
                'threeDAssets',
                'virtualTours',
            ])
            ->where('slug', $slug)
            ->where('is_published', true)
            ->firstOrFail();
    }

    public function create(array $data): Property
    {
        $amenityIds = $data['amenity_ids'] ?? [];
        unset($data['amenity_ids']);

        if (empty($data['slug'])) {
            $data['slug'] = Str::slug($data['title']) . '-' . Str::lower(Str::random(5));
        }

        if (empty($data['verification_status'])) {
            $isPublished = array_key_exists('is_published', $data) ? (bool) $data['is_published'] : true;
            $data['verification_status'] = $isPublished ? 'published' : 'verified';
        }

        $property = Property::create($data);

        if (! empty($amenityIds)) {
            $property->amenities()->sync($amenityIds);
        }

        $this->auditLog->record('property.created', $property, null, $property->toArray());

        return $property->load(['propertyType', 'location', 'builder', 'amenities', 'media', 'floorPlans']);
    }

    public function update(Property $property, array $data): Property
    {
        $oldValues = $property->toArray();
        $amenityIds = $data['amenity_ids'] ?? null;
        unset($data['amenity_ids']);

        $property->update($data);

        if ($amenityIds !== null) {
            $property->amenities()->sync($amenityIds);
        }

        $this->auditLog->record('property.updated', $property, $oldValues, $property->fresh()->toArray());

        return $property->load(['propertyType', 'location', 'builder', 'amenities', 'media', 'floorPlans']);
    }

    public function delete(Property $property): void
    {
        $oldValues = $property->toArray();
        $property->delete();
        $this->auditLog->record('property.deleted', $property, $oldValues, null);
    }

    private function applyFilters(Builder $query, array $filters): void
    {
        if (! empty($filters['purpose']) && $filters['purpose'] !== 'all') {
            $query->where('purpose', $filters['purpose']);
        }

        if (! empty($filters['locality']) && $filters['locality'] !== 'all') {
            $locality = $filters['locality'];
            $query->whereHas('location', function (Builder $q) use ($locality) {
                $q->where('slug', $locality)->orWhere('name', $locality);
            });
        }

        if (! empty($filters['type']) && $filters['type'] !== 'all') {
            $type = $filters['type'];
            $query->whereHas('propertyType', function (Builder $q) use ($type) {
                $q->where('slug', $type)->orWhere('name', $type);
            });
        }

        if (! empty($filters['bhk']) && $filters['bhk'] !== 'all') {
            $query->where('bhk', $filters['bhk']);
        }

        if (! empty($filters['availability']) && $filters['availability'] !== 'all') {
            $query->where('availability_status', $filters['availability']);
        }

        if (! empty($filters['min_price'])) {
            $query->where('price', '>=', (float) $filters['min_price']);
        }

        if (! empty($filters['max_price'])) {
            $query->where('price', '<=', (float) $filters['max_price']);
        }

        if (! empty($filters['min_area'])) {
            $query->where('area_sqft', '>=', (float) $filters['min_area']);
        }

        if (! empty($filters['q'])) {
            $q = trim($filters['q']);
            $query->where(function (Builder $sub) use ($q) {
                $sub->where('title', 'like', "%{$q}%")
                    ->orWhere('summary', 'like', "%{$q}%")
                    ->orWhereHas('location', fn (Builder $lq) => $lq->where('name', 'like', "%{$q}%"))
                    ->orWhereHas('propertyType', fn (Builder $tq) => $tq->where('name', 'like', "%{$q}%"));
            });
        }
    }

    private function applySorting(Builder $query, string $sort): void
    {
        match ($sort) {
            'price_asc' => $query->orderByRaw('price IS NULL, price ASC'),
            'price_desc' => $query->orderByRaw('price IS NULL, price DESC'),
            'area_desc' => $query->orderByDesc('area_sqft'),
            'featured' => $query->orderByDesc('is_featured')->latest(),
            default => $query->latest(),
        };
    }
}
