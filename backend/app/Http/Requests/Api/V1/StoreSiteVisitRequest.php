<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class StoreSiteVisitRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'visitor_name' => ['required', 'string', 'min:2', 'max:120'],
            'visitor_email' => ['required', 'email:rfc', 'max:150'],
            'visitor_phone' => ['required', 'string', 'min:10', 'max:30'],
            'property_id' => ['nullable', 'integer', 'exists:properties,id'],
            'project_id' => ['nullable', 'integer', 'exists:projects,id'],
            'assigned_executive_id' => ['nullable', 'integer', 'exists:users,id'],
            'scheduled_at' => ['required', 'date', 'after:now'],
            'duration_minutes' => ['nullable', 'integer', 'min:15', 'max:180'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
