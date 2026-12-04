<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\PropertyResource;
use App\Models\Customer;
use App\Models\Favorite;
use App\Models\Inquiry;
use App\Models\Property;
use App\Models\PropertyComparison;
use App\Models\RecentlyViewedProperty;
use App\Models\SiteVisit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class CustomerController extends Controller
{
    #[OA\Get(
        path: '/customer/profile',
        summary: 'Get authenticated customer profile',
        security: [['sanctum' => []]],
        tags: ['Customer Portal'],
        responses: [new OA\Response(response: 200, description: 'Customer profile')]
    )]
    public function profile(Request $request): JsonResponse
    {
        $user = $request->user();
        $customer = Customer::firstOrCreate(
            ['user_id' => $user->id],
            ['phone' => $user->phone, 'city' => 'Ahmedabad', 'currency' => 'INR']
        );

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
            ],
            'profile' => $customer,
        ]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:120'],
            'phone' => ['nullable', 'string', 'max:25'],
            'city' => ['nullable', 'string', 'max:100'],
            'preferred_purpose' => ['nullable', 'string', 'max:30'],
            'budget_min' => ['nullable', 'numeric', 'min:0'],
            'budget_max' => ['nullable', 'numeric', 'min:0'],
            'preferred_localities' => ['nullable', 'array'],
        ]);

        $user = $request->user();
        if (isset($validated['name']) || isset($validated['phone'])) {
            $user->update(array_intersect_key($validated, array_flip(['name', 'phone'])));
        }

        $customer = Customer::updateOrCreate(
            ['user_id' => $user->id],
            array_intersect_key($validated, array_flip([
                'phone', 'city', 'preferred_purpose', 'budget_min', 'budget_max', 'preferred_localities',
            ]))
        );

        return response()->json(['profile' => $customer]);
    }

    public function favorites(Request $request): JsonResponse
    {
        $properties = Property::query()
            ->whereIn('id', $request->user()->favorites()->pluck('property_id'))
            ->with(['propertyType', 'location', 'media'])
            ->get();

        return response()->json(['data' => PropertyResource::collection($properties)]);
    }

    public function toggleFavorite(Request $request, int $propertyId): JsonResponse
    {
        Property::findOrFail($propertyId);
        $existing = Favorite::where('user_id', $request->user()->id)
            ->where('property_id', $propertyId)
            ->first();

        if ($existing) {
            $existing->delete();
            return response()->json(['favorited' => false]);
        }

        Favorite::create(['user_id' => $request->user()->id, 'property_id' => $propertyId]);
        return response()->json(['favorited' => true], 201);
    }

    public function recentlyViewed(Request $request): JsonResponse
    {
        $ids = RecentlyViewedProperty::where('user_id', $request->user()->id)
            ->orderByDesc('viewed_at')
            ->limit(12)
            ->pluck('property_id');

        $properties = Property::whereIn('id', $ids)->with(['propertyType', 'location'])->get();

        return response()->json(['data' => PropertyResource::collection($properties)]);
    }

    public function recordView(Request $request, int $propertyId): JsonResponse
    {
        Property::findOrFail($propertyId);

        RecentlyViewedProperty::updateOrCreate(
            ['user_id' => $request->user()->id, 'property_id' => $propertyId],
            ['viewed_at' => now()]
        );

        return response()->json(['recorded' => true]);
    }

    public function comparisons(Request $request): JsonResponse
    {
        $ids = $request->user()->comparisons()->pluck('property_id');
        $properties = Property::whereIn('id', $ids)->with(['propertyType', 'location', 'amenities'])->get();

        return response()->json(['data' => PropertyResource::collection($properties)]);
    }

    public function toggleComparison(Request $request, int $propertyId): JsonResponse
    {
        Property::findOrFail($propertyId);
        $user = $request->user();

        $existing = PropertyComparison::where('user_id', $user->id)
            ->where('property_id', $propertyId)
            ->first();

        if ($existing) {
            $existing->delete();
            return response()->json(['in_comparison' => false]);
        }

        if ($user->comparisons()->count() >= 4) {
            return response()->json(['message' => 'You can compare up to 4 properties at a time.'], 422);
        }

        PropertyComparison::create(['user_id' => $user->id, 'property_id' => $propertyId]);
        return response()->json(['in_comparison' => true], 201);
    }

    public function inquiries(Request $request): JsonResponse
    {
        $customerId = $request->user()->customer?->id;
        $inquiries = Inquiry::query()
            ->where(function ($q) use ($customerId, $request) {
                if ($customerId) {
                    $q->where('customer_id', $customerId);
                }
                $q->orWhere('email', $request->user()->email);
            })
            ->with(['property:id,title,slug', 'project:id,name,slug'])
            ->latest()
            ->get();

        return response()->json(['data' => $inquiries]);
    }

    public function siteVisits(Request $request): JsonResponse
    {
        $customerId = $request->user()->customer?->id;
        $visits = SiteVisit::query()
            ->where(function ($q) use ($customerId, $request) {
                if ($customerId) {
                    $q->where('customer_id', $customerId);
                }
                $q->orWhere('visitor_email', $request->user()->email);
            })
            ->with(['property:id,title,slug', 'project:id,name,slug'])
            ->orderByDesc('scheduled_at')
            ->get();

        return response()->json(['data' => $visits]);
    }
}
