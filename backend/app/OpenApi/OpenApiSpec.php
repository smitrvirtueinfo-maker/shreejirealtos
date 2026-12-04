<?php

namespace App\OpenApi;

use OpenApi\Attributes as OA;

#[OA\Info(
    version: '1.0.0',
    title: 'Shreeji Realtors API v1',
    description: 'Production REST API for Shreeji Realtors (Ahmedabad, Gujarat) — Properties, Projects, Customer Portal, Inquiries, Site Visits, and Media Storage.',
    contact: new OA\Contact(email: 'advisory@shreejirealtors.com')
)]
#[OA\Server(
    url: '/api/v1',
    description: 'API v1 Base Path'
)]
#[OA\SecurityScheme(
    securityScheme: 'sanctum',
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'Token',
    description: 'Enter your Laravel Sanctum Bearer token'
)]
class OpenApiSpec
{
}
