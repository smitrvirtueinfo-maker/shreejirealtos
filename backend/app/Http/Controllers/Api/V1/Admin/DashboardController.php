<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Inquiry;
use App\Models\Project;
use App\Models\Property;
use App\Models\SiteVisit;
use App\Models\Unit;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $totalProperties = Property::count();
        $publishedProperties = Property::where('is_published', true)->count();
        $draftProperties = Property::where('is_published', false)->count();
        $totalProjects = Project::count();
        $availableUnits = Unit::where('availability_status', 'available')->count();
        $newInquiries = Inquiry::where('status', 'new')->count();
        $activeLeads = Inquiry::whereNotIn('status', ['converted', 'closed_lost', 'closed', 'spam'])->count();
        $siteVisitsCount = SiteVisit::count();
        $convertedLeads = Inquiry::where('status', 'converted')->count();

        $leadSources = Inquiry::query()
            ->select('source', DB::raw('COUNT(*) as total'))
            ->groupBy('source')
            ->orderByDesc('total')
            ->get();

        $monthlyInquiries = Inquiry::query()
            ->select(
                DB::raw("DATE_FORMAT(created_at, '%Y-%m') as month"),
                DB::raw('COUNT(*) as total')
            )
            ->where('created_at', '>=', now()->subMonths(6)->startOfMonth())
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        $propertyCategories = Property::query()
            ->join('property_types', 'properties.property_type_id', '=', 'property_types.id')
            ->select('property_types.name as category', DB::raw('COUNT(properties.id) as total'))
            ->groupBy('property_types.name')
            ->orderByDesc('total')
            ->get();

        $recentInquiries = Inquiry::query()
            ->with(['property:id,title,slug', 'assignedExecutive:id,name'])
            ->latest()
            ->limit(6)
            ->get();

        $upcomingVisits = SiteVisit::query()
            ->with(['property:id,title', 'project:id,name', 'assignedExecutive:id,name'])
            ->whereNotIn('status', ['cancelled', 'completed'])
            ->where('scheduled_at', '>=', now()->subDay())
            ->orderBy('scheduled_at')
            ->limit(6)
            ->get();

        $recentActivities = AuditLog::query()
            ->with('user:id,name')
            ->latest()
            ->limit(10)
            ->get();

        return response()->json([
            'kpis' => [
                'total_properties' => $totalProperties,
                'published_properties' => $publishedProperties,
                'draft_properties' => $draftProperties,
                'total_projects' => $totalProjects,
                'available_units' => $availableUnits,
                'new_inquiries' => $newInquiries,
                'active_leads' => $activeLeads,
                'site_visits' => $siteVisitsCount,
                'converted_leads' => $convertedLeads,
            ],
            'charts' => [
                'lead_sources' => $leadSources,
                'monthly_inquiries' => $monthlyInquiries,
                'property_categories' => $propertyCategories,
            ],
            'recent_inquiries' => $recentInquiries,
            'upcoming_visits' => $upcomingVisits,
            'recent_activities' => $recentActivities,
        ]);
    }
}
