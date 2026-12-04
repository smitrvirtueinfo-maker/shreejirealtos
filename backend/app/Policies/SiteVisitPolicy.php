<?php

namespace App\Policies;

use App\Models\SiteVisit;
use App\Models\User;

class SiteVisitPolicy
{
    public function view(User $user, SiteVisit $visit): bool
    {
        if ($user->hasRole(['super-admin', 'admin'])) {
            return true;
        }
        if ($user->hasRole('executive') && $visit->assigned_executive_id === $user->id) {
            return true;
        }

        return $user->customer && $visit->customer_id === $user->customer->id;
    }

    public function update(User $user, SiteVisit $visit): bool
    {
        if ($user->hasPermission('site-visits.manage')) {
            return true;
        }

        return $user->customer && $visit->customer_id === $user->customer->id;
    }
}
