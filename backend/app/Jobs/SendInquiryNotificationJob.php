<?php

namespace App\Jobs;

use App\Models\Inquiry;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class SendInquiryNotificationJob implements ShouldQueue
{
    use Queueable;

    public function __construct(public readonly Inquiry $inquiry) {}

    public function handle(): void
    {
        Log::info('Shreeji Realtors inquiry queued for advisory notification', [
            'reference_code' => $this->inquiry->reference_code,
            'email' => $this->inquiry->email,
            'property_id' => $this->inquiry->property_id,
            'project_id' => $this->inquiry->project_id,
        ]);
    }
}
