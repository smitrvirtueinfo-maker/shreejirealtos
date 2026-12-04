<?php

namespace App\Providers;

use App\Models\Inquiry;
use App\Models\Property;
use App\Models\SiteVisit;
use App\Models\User;
use App\Policies\InquiryPolicy;
use App\Policies\PropertyPolicy;
use App\Policies\SiteVisitPolicy;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Gate::policy(Property::class, PropertyPolicy::class);
        Gate::policy(Inquiry::class, InquiryPolicy::class);
        Gate::policy(SiteVisit::class, SiteVisitPolicy::class);

        Gate::define('access-admin', fn (User $user) => $user->isAdmin());

        RateLimiter::for('api', function (Request $request) {
            return Limit::perMinute(120)->by($request->user()?->id ?: $request->ip());
        });

        RateLimiter::for('auth', function (Request $request) {
            return app()->isLocal()
                ? Limit::perMinute(60)->by($request->ip())
                : Limit::perMinute(20)->by($request->ip());
        });

        RateLimiter::for('inquiries', function (Request $request) {
            return Limit::perMinute(6)->by($request->ip());
        });
    }
}
