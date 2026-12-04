<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleAndPermissionSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            ['name' => 'Super Admin', 'slug' => 'super-admin', 'description' => 'Full platform & RBAC governance'],
            ['name' => 'Admin', 'slug' => 'admin', 'description' => 'Full operations, CRM, inventory, and CMS management'],
            ['name' => 'Property Manager', 'slug' => 'property-manager', 'description' => 'Properties, projects, builders, and media management'],
            ['name' => 'Sales Executive', 'slug' => 'executive', 'description' => 'Assigned leads, customers, and site visit execution'],
            ['name' => 'Content Manager', 'slug' => 'content-manager', 'description' => 'CMS, blogs, testimonials, and SEO management'],
            ['name' => 'Customer', 'slug' => 'customer', 'description' => 'Registered property seeker'],
        ];

        foreach ($roles as $role) {
            Role::updateOrCreate(['slug' => $role['slug']], $role);
        }

        $permissions = [
            ['name' => 'View Dashboard', 'slug' => 'dashboard.view', 'module' => 'dashboard'],
            ['name' => 'Manage Properties', 'slug' => 'properties.manage', 'module' => 'properties'],
            ['name' => 'Manage Projects', 'slug' => 'projects.manage', 'module' => 'projects'],
            ['name' => 'Manage Builders', 'slug' => 'builders.manage', 'module' => 'builders'],
            ['name' => 'Manage Inquiries & Leads', 'slug' => 'inquiries.manage', 'module' => 'inquiries'],
            ['name' => 'Manage Customers', 'slug' => 'customers.manage', 'module' => 'customers'],
            ['name' => 'Manage Site Visits', 'slug' => 'site-visits.manage', 'module' => 'site_visits'],
            ['name' => 'Manage CMS', 'slug' => 'cms.manage', 'module' => 'cms'],
            ['name' => 'Manage SEO', 'slug' => 'seo.manage', 'module' => 'seo'],
            ['name' => 'Upload & Manage Media', 'slug' => 'media.upload', 'module' => 'media'],
            ['name' => 'Manage Roles & Users', 'slug' => 'roles.manage', 'module' => 'system'],
            ['name' => 'Manage System Settings', 'slug' => 'settings.manage', 'module' => 'system'],
            ['name' => 'View Audit Logs', 'slug' => 'audit-logs.view', 'module' => 'system'],
        ];

        foreach ($permissions as $perm) {
            Permission::updateOrCreate(['slug' => $perm['slug']], $perm);
        }

        $allPermissionIds = Permission::pluck('id')->all();
        Role::where('slug', 'super-admin')->first()?->permissions()->sync($allPermissionIds);
        Role::where('slug', 'admin')->first()?->permissions()->sync(
            Permission::where('slug', '!=', 'roles.manage')->pluck('id')->all()
        );
        Role::where('slug', 'property-manager')->first()?->permissions()->sync(
            Permission::whereIn('slug', ['dashboard.view', 'properties.manage', 'projects.manage', 'builders.manage', 'media.upload'])->pluck('id')->all()
        );
        Role::where('slug', 'executive')->first()?->permissions()->sync(
            Permission::whereIn('slug', ['dashboard.view', 'inquiries.manage', 'customers.manage', 'site-visits.manage'])->pluck('id')->all()
        );
        Role::where('slug', 'content-manager')->first()?->permissions()->sync(
            Permission::whereIn('slug', ['dashboard.view', 'cms.manage', 'seo.manage', 'media.upload'])->pluck('id')->all()
        );
    }
}
