<?php

use App\Http\Controllers\Api\V1\Admin\AdminBuilderController;
use App\Http\Controllers\Api\V1\Admin\AdminCmsController;
use App\Http\Controllers\Api\V1\Admin\AdminCrmController;
use App\Http\Controllers\Api\V1\Admin\AdminProjectController;
use App\Http\Controllers\Api\V1\Admin\AdminPropertyController;
use App\Http\Controllers\Api\V1\Admin\AdminSystemController;
use App\Http\Controllers\Api\V1\Admin\DashboardController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\ContentController;
use App\Http\Controllers\Api\V1\CustomerController;
use App\Http\Controllers\Api\V1\InquiryController;
use App\Http\Controllers\Api\V1\MediaController;
use App\Http\Controllers\Api\V1\ProjectController;
use App\Http\Controllers\Api\V1\PropertyController;
use App\Http\Controllers\Api\V1\SiteVisitController;
use App\Http\Controllers\Api\V1\ThreeDExperienceController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->middleware('throttle:api')->group(function () {
    Route::get('/health', fn () => response()->json(['status' => 'ok', 'service' => 'Shreeji Realtors API v1']));

    // Authentication
    Route::prefix('auth')->middleware('throttle:auth')->group(function () {
        Route::post('/register', [AuthController::class, 'register']);
        Route::post('/login', [AuthController::class, 'login']);
        Route::post('/admin/login', [AuthController::class, 'adminLogin']);
        Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
        Route::post('/reset-password', [AuthController::class, 'resetPassword']);
        Route::get('/email/verify/{id}/{hash}', [AuthController::class, 'verifyEmail'])
            ->middleware('signed')
            ->name('verification.verify');

        Route::middleware('auth:sanctum')->group(function () {
            Route::post('/logout', [AuthController::class, 'logout']);
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/email/resend', [AuthController::class, 'resendVerification']);
        });
    });

    // Public Properties & Projects
    Route::get('/properties', [PropertyController::class, 'index']);
    Route::get('/properties/featured', [PropertyController::class, 'featured']);
    Route::get('/properties/search', [PropertyController::class, 'search']);
    Route::get('/properties/{slug}', [PropertyController::class, 'show']);

    Route::get('/projects', [ProjectController::class, 'index']);
    Route::get('/projects/{slug}', [ProjectController::class, 'show']);
    Route::get('/projects/{slug}/units', [ProjectController::class, 'units']);
    Route::get('/3d-experience/{slug}', [ThreeDExperienceController::class, 'show']);

    // Public Reference & CMS Content
    Route::get('/locations', [ContentController::class, 'locations']);
    Route::get('/property-types', [ContentController::class, 'propertyTypes']);
    Route::get('/amenities', [ContentController::class, 'amenities']);
    Route::get('/builders', [ContentController::class, 'builders']);
    Route::get('/blog', [ContentController::class, 'blogPosts']);
    Route::get('/blog/{slug}', [ContentController::class, 'blogPost']);
    Route::get('/testimonials', [ContentController::class, 'testimonials']);
    Route::get('/settings', [ContentController::class, 'settings']);

    // Public Lead Capture & Site Visit Booking
    Route::post('/inquiries', [InquiryController::class, 'store'])->middleware('throttle:inquiries');
    Route::post('/site-visits', [SiteVisitController::class, 'store'])->middleware('throttle:inquiries');

    // Authenticated Routes
    Route::middleware('auth:sanctum')->group(function () {
        // Customer Portal
        Route::prefix('customer')->group(function () {
            Route::get('/profile', [CustomerController::class, 'profile']);
            Route::put('/profile', [CustomerController::class, 'updateProfile']);
            Route::get('/favorites', [CustomerController::class, 'favorites']);
            Route::post('/favorites/{propertyId}', [CustomerController::class, 'toggleFavorite']);
            Route::get('/recently-viewed', [CustomerController::class, 'recentlyViewed']);
            Route::post('/recently-viewed/{propertyId}', [CustomerController::class, 'recordView']);
            Route::get('/comparisons', [CustomerController::class, 'comparisons']);
            Route::post('/comparisons/{propertyId}', [CustomerController::class, 'toggleComparison']);
            Route::get('/inquiries', [CustomerController::class, 'inquiries']);
            Route::get('/site-visits', [CustomerController::class, 'siteVisits']);
        });

        Route::patch('/site-visits/{id}/reschedule', [SiteVisitController::class, 'reschedule']);
        Route::patch('/site-visits/{id}/cancel', [SiteVisitController::class, 'cancel']);

        // Admin & Enterprise CRM Routes
        Route::prefix('admin')->middleware('role:super-admin,admin,property-manager,executive,content-manager')->group(function () {
            Route::get('/dashboard', [DashboardController::class, 'index'])->middleware('permission:dashboard.view');

            // Properties
            Route::middleware('permission:properties.manage')->group(function () {
                Route::get('/properties', [AdminPropertyController::class, 'index']);
                Route::get('/properties/{id}', [AdminPropertyController::class, 'show']);
                Route::post('/properties', [PropertyController::class, 'store']);
                Route::put('/properties/{id}', [PropertyController::class, 'update']);
                Route::delete('/properties/{id}', [PropertyController::class, 'destroy']);
                Route::patch('/properties/{id}/toggle-publish', [AdminPropertyController::class, 'togglePublish']);
                Route::patch('/properties/{id}/verify', [AdminPropertyController::class, 'updateVerification']);
                Route::patch('/properties/{id}/toggle-featured', [AdminPropertyController::class, 'toggleFeatured']);
                Route::patch('/properties/{id}/media-order', [AdminPropertyController::class, 'updateMediaOrder']);
                Route::post('/amenities', [ContentController::class, 'storeAmenity']);
            });

            // Projects, Buildings, Floors, Units
            Route::middleware('permission:projects.manage')->group(function () {
                Route::get('/projects', [AdminProjectController::class, 'index']);
                Route::post('/projects', [AdminProjectController::class, 'store']);
                Route::put('/projects/{id}', [AdminProjectController::class, 'update']);
                Route::delete('/projects/{id}', [AdminProjectController::class, 'destroy']);
                Route::post('/projects/{projectId}/buildings', [AdminProjectController::class, 'createBuilding']);
                Route::post('/buildings/{buildingId}/floors', [AdminProjectController::class, 'createFloor']);
                Route::post('/floors/{floorId}/units/bulk', [AdminProjectController::class, 'bulkCreateUnits']);
                Route::patch('/units/{id}', [AdminProjectController::class, 'updateUnit']);

                Route::get('/3d-assets', [ThreeDExperienceController::class, 'adminIndex']);
                Route::patch('/3d-assets/{id}', [ThreeDExperienceController::class, 'adminUpdateAsset']);
                Route::post('/virtual-tours', [ThreeDExperienceController::class, 'adminStoreTour']);
                Route::delete('/virtual-tours/{id}', [ThreeDExperienceController::class, 'adminDeleteTour']);
            });

            // Builders
            Route::middleware('permission:builders.manage')->group(function () {
                Route::get('/builders', [AdminBuilderController::class, 'index']);
                Route::post('/builders', [AdminBuilderController::class, 'store']);
                Route::put('/builders/{id}', [AdminBuilderController::class, 'update']);
                Route::delete('/builders/{id}', [AdminBuilderController::class, 'destroy']);
            });

            // Lead CRM
            Route::middleware('permission:inquiries.manage')->group(function () {
                Route::get('/inquiries', [AdminCrmController::class, 'leads']);
                Route::get('/inquiries/export', [AdminCrmController::class, 'exportLeads']);
                Route::get('/inquiries/{id}', [AdminCrmController::class, 'showLead']);
                Route::patch('/inquiries/{id}', [AdminCrmController::class, 'updateLead']);
                Route::get('/executives', [AdminCrmController::class, 'executives']);
            });

            // Customers
            Route::middleware('permission:customers.manage')->group(function () {
                Route::get('/customers', [AdminCrmController::class, 'customers']);
                Route::get('/customers/{id}', [AdminCrmController::class, 'showCustomer']);
                Route::patch('/customers/{id}', [AdminCrmController::class, 'updateCustomer']);
            });

            // Site Visits
            Route::middleware('permission:site-visits.manage')->group(function () {
                Route::get('/site-visits', [AdminCrmController::class, 'siteVisits']);
                Route::patch('/site-visits/{id}/confirm', [SiteVisitController::class, 'confirm']);
                Route::patch('/site-visits/{id}/reminder', [AdminCrmController::class, 'toggleVisitReminder']);
            });

            // CMS & SEO
            Route::middleware('permission:cms.manage')->group(function () {
                Route::get('/cms/blogs', [AdminCmsController::class, 'blogs']);
                Route::post('/cms/blogs', [AdminCmsController::class, 'storeBlog']);
                Route::put('/cms/blogs/{id}', [AdminCmsController::class, 'updateBlog']);
                Route::delete('/cms/blogs/{id}', [AdminCmsController::class, 'deleteBlog']);
                Route::get('/cms/testimonials', [AdminCmsController::class, 'testimonials']);
                Route::post('/cms/testimonials', [AdminCmsController::class, 'storeTestimonial']);
                Route::put('/cms/testimonials/{id}', [AdminCmsController::class, 'updateTestimonial']);
                Route::delete('/cms/testimonials/{id}', [AdminCmsController::class, 'deleteTestimonial']);
                Route::get('/cms/sections', [AdminCmsController::class, 'sections']);
                Route::put('/cms/sections/{key}', [AdminCmsController::class, 'upsertSection']);
            });

            Route::middleware('permission:seo.manage')->group(function () {
                Route::get('/seo', [AdminCmsController::class, 'seoList']);
                Route::post('/seo', [AdminCmsController::class, 'upsertSeo']);
            });

            // Media Library
            Route::middleware('permission:media.upload')->group(function () {
                Route::get('/media', [AdminCmsController::class, 'mediaLibrary']);
                Route::post('/media/upload', [MediaController::class, 'upload']);
                Route::delete('/media/{id}', [MediaController::class, 'destroy']);
            });

            // Roles & System Settings
            Route::middleware('permission:roles.manage')->group(function () {
                Route::get('/roles', [AdminSystemController::class, 'roles']);
                Route::put('/roles/{roleId}/permissions', [AdminSystemController::class, 'updateRolePermissions']);
                Route::get('/users', [AdminSystemController::class, 'users']);
                Route::post('/users', [AdminSystemController::class, 'createUser']);
                Route::patch('/users/{userId}/roles', [AdminSystemController::class, 'updateUserRoles']);
            });

            Route::middleware('permission:settings.manage')->group(function () {
                Route::get('/settings', [AdminSystemController::class, 'settings']);
                Route::put('/settings', [AdminSystemController::class, 'updateSettings']);
            });
        });
    });
});
