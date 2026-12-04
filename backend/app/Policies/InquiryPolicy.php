<?php

namespace App\Policies;

use App\Models\Inquiry;
use App\Models\User;

class InquiryPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermission('inquiries.manage');
    }

    public function view(User $user, Inquiry $inquiry): bool
    {
        if ($user->hasRole(['super-admin', 'admin'])) {
            return true;
        }
        if ($user->hasRole('executive') && $inquiry->assigned_executive_id === $user->id) {
            return true;
        }

        return $user->customer && $inquiry->customer_id === $user->customer->id;
    }

    public function update(User $user, Inquiry $inquiry): bool
    {
        return $user->hasPermission('inquiries.manage');
    }
}
