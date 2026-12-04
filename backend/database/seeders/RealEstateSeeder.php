<?php

namespace Database\Seeders;

use App\Models\Amenity;
use App\Models\BlogPost;
use App\Models\Builder;
use App\Models\Building;
use App\Models\Customer;
use App\Models\Floor;
use App\Models\FloorPlan;
use App\Models\Location;
use App\Models\Project;
use App\Models\Property;
use App\Models\PropertyMedia;
use App\Models\PropertyType;
use App\Models\Role;
use App\Models\Testimonial;
use App\Models\ThreeDAsset;
use App\Models\Unit;
use App\Models\User;
use App\Models\WebsiteSetting;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class RealEstateSeeder extends Seeder
{
    public function run(): void
    {
        $adminRole = Role::where('slug', 'super-admin')->first();
        $execRole = Role::where('slug', 'executive')->first();
        $customerRole = Role::where('slug', 'customer')->first();

        $admin = User::updateOrCreate(
            ['email' => 'admin@shreejirealtors.com'],
            [
                'name' => 'Shreeji Advisory Admin',
                'phone' => '+91 79 4000 1001',
                'password' => Hash::make(env('SEED_ADMIN_PASSWORD', Str::password(16))),
                'email_verified_at' => now(),
                'is_active' => true,
            ]
        );
        if ($adminRole) {
            $admin->roles()->syncWithoutDetaching([$adminRole->id]);
        }

        $executive = User::updateOrCreate(
            ['email' => 'executive@shreejirealtors.com'],
            [
                'name' => 'Aarav Mehta (Senior Advisor)',
                'phone' => '+91 79 4000 1002',
                'password' => Hash::make(env('SEED_EXEC_PASSWORD', Str::password(16))),
                'email_verified_at' => now(),
                'is_active' => true,
            ]
        );
        if ($execRole) {
            $executive->roles()->syncWithoutDetaching([$execRole->id]);
        }

        $demoCustomerUser = User::updateOrCreate(
            ['email' => 'client@shreejirealtors.com'],
            [
                'name' => 'Rohan Patel',
                'phone' => '+91 98250 11223',
                'password' => Hash::make(env('SEED_CUSTOMER_PASSWORD', Str::password(16))),
                'email_verified_at' => now(),
                'is_active' => true,
            ]
        );
        if ($customerRole) {
            $demoCustomerUser->roles()->syncWithoutDetaching([$customerRole->id]);
        }
        Customer::updateOrCreate(
            ['user_id' => $demoCustomerUser->id],
            [
                'phone' => '+91 98250 11223',
                'city' => 'Ahmedabad',
                'preferred_purpose' => 'sale',
                'budget_min' => 25000000,
                'budget_max' => 85000000,
                'currency' => 'INR',
                'preferred_localities' => ['Ambli–Bopal Road', 'Sindhu Bhavan Road (SBR)'],
            ]
        );

        // Property Types
        $types = [
            ['name' => 'Penthouse', 'slug' => 'penthouse', 'category' => 'residential'],
            ['name' => 'Sky Residence', 'slug' => 'sky-residence', 'category' => 'residential'],
            ['name' => 'Villa & Bungalow', 'slug' => 'villa-bungalow', 'category' => 'residential'],
            ['name' => 'Grade-A Office', 'slug' => 'grade-a-office', 'category' => 'commercial'],
            ['name' => 'Retail Showroom', 'slug' => 'retail-showroom', 'category' => 'commercial'],
        ];
        foreach ($types as $t) {
            PropertyType::updateOrCreate(['slug' => $t['slug']], $t);
        }

        // Ahmedabad Locations
        $locationsData = [
            [
                'name' => 'Sindhu Bhavan Road (SBR)',
                'slug' => 'sindhu-bhavan-road-sbr',
                'corridor' => 'West Ahmedabad',
                'profile' => 'Premier luxury residential & high-street retail boulevard.',
                'image_url' => '/images/hero-architecture.jpg',
                'is_featured' => true,
            ],
            [
                'name' => 'Ambli–Bopal Road',
                'slug' => 'ambli-bopal-road',
                'corridor' => 'West Ahmedabad',
                'profile' => 'Low-density bespoke villas, golf-side estates, and sky penthouses.',
                'image_url' => '/images/ahmedabad-courtyard.jpg',
                'is_featured' => true,
            ],
            [
                'name' => 'Prahlad Nagar',
                'slug' => 'prahlad-nagar',
                'corridor' => 'SG Highway Belt',
                'profile' => 'Established corporate headquarters and executive residences.',
                'image_url' => '/images/commercial-tower.jpg',
                'is_featured' => true,
            ],
            [
                'name' => 'Thaltej & Shilaj',
                'slug' => 'thaltej-shilaj',
                'corridor' => 'North-West Corridor',
                'profile' => 'Architectural residences balancing greenery with urban connectivity.',
                'image_url' => '/images/residential-sanctuary.jpg',
                'is_featured' => true,
            ],
            [
                'name' => 'Science City',
                'slug' => 'science-city',
                'corridor' => 'SG Highway West',
                'profile' => 'Expansive gated communities and contemporary family sanctuaries.',
                'image_url' => '/images/hero-architecture.jpg',
                'is_featured' => true,
            ],
            [
                'name' => 'SG Highway & GIFT Corridor',
                'slug' => 'sg-highway-gift-corridor',
                'corridor' => 'Institutional & IT Belt',
                'profile' => 'Grade-A commercial towers and institutional investment hubs.',
                'image_url' => '/images/commercial-tower.jpg',
                'is_featured' => true,
            ],
        ];
        foreach ($locationsData as $loc) {
            Location::updateOrCreate(['slug' => $loc['slug']], $loc);
        }

        // Amenities
        $amenitiesList = [
            'Private Elevator Foyer',
            'Double-Height Living Volume',
            'Landscaped Sky Deck',
            'Temperature-Controlled Lap Pool',
            '24/7 Concierge & Security',
            'Carved Stone Jaali Facade',
            'EV Charging Bay',
            'High-Speed Destination Elevators',
            '100% DG Redundancy',
            'Clubhouse & Fitness Studio',
        ];
        foreach ($amenitiesList as $aName) {
            Amenity::updateOrCreate(
                ['slug' => Str::slug($aName)],
                ['name' => $aName, 'category' => 'luxury']
            );
        }

        // Builders
        $builder1 = Builder::updateOrCreate(
            ['slug' => 'shreeji-architectural-partners'],
            [
                'name' => 'Aurelia Urban Estates LLP',
                'rera_registration_no' => 'PR/GJ/AHMEDABAD/AHMEDABAD CITY/AUDA/RAA00101',
                'website' => 'https://shreejirealtors.com',
                'email' => 'partners@shreejirealtors.com',
                'established_year' => 2012,
                'description' => 'Boutique architectural developer focused on low-density West Ahmedabad sanctuaries.',
                'is_verified' => true,
            ]
        );
        $builder2 = Builder::updateOrCreate(
            ['slug' => 'meridian-commercial-infra'],
            [
                'name' => 'Meridian Commercial Infra Pvt. Ltd.',
                'rera_registration_no' => 'PR/GJ/AHMEDABAD/AHMEDABAD CITY/AUDA/CAA00205',
                'website' => 'https://shreejirealtors.com',
                'email' => 'commercial@shreejirealtors.com',
                'established_year' => 2015,
                'description' => 'Grade-A corporate and retail developments across SG Highway & GIFT corridor.',
                'is_verified' => true,
            ]
        );

        $locAmbli = Location::where('slug', 'ambli-bopal-road')->firstOrFail();
        $locSbr = Location::where('slug', 'sindhu-bhavan-road-sbr')->firstOrFail();
        $locPrahlad = Location::where('slug', 'prahlad-nagar')->firstOrFail();
        $locThaltej = Location::where('slug', 'thaltej-shilaj')->firstOrFail();
        $locScience = Location::where('slug', 'science-city')->firstOrFail();
        $locGift = Location::where('slug', 'sg-highway-gift-corridor')->firstOrFail();

        // Projects with Buildings -> Floors -> Units
        $proj1 = Project::updateOrCreate(
            ['slug' => 'aurelia-courtyard-residences-ambli'],
            [
                'name' => 'The Aurelia Courtyard',
                'builder_id' => $builder1->id,
                'location_id' => $locAmbli->id,
                'project_type' => 'Residential',
                'status' => 'Under Construction',
                'rera_number' => 'PR/GJ/AHMEDABAD/AHMEDABAD CITY/AUDA/RAA10245/010126',
                'configurations' => '4 & 5 BHK Sky Residences',
                'min_price' => 48000000,
                'max_price' => 92000000,
                'currency' => 'INR',
                'min_area_sqft' => 4200,
                'max_area_sqft' => 6800,
                'tagline' => 'Low-density architectural living framed by water courts and travertine.',
                'description' => 'A flagship low-density residential enclave along Ambli–Bopal Road featuring private lift foyers, shaded verandas, and landscaped water courts.',
                'hero_image_url' => '/images/hero-architecture.jpg',
                'amenities_summary' => ['Infinity Reflecting Pool', 'Private Concierge & Valet', 'Wellness Spa', 'Sculpture Court'],
                'is_featured' => true,
                'has_3d_experience' => true,
                'possession_date' => '2027-12-31',
            ]
        );

        // Buildings -> Floors -> Units for Project 1
        $towerA = Building::updateOrCreate(
            ['project_id' => $proj1->id, 'code' => 'TOWER-A'],
            ['name' => 'Tower Aurelia North', 'total_floors' => 14, 'status' => 'Active']
        );
        $towerB = Building::updateOrCreate(
            ['project_id' => $proj1->id, 'code' => 'TOWER-B'],
            ['name' => 'Tower Aurelia South', 'total_floors' => 14, 'status' => 'Active']
        );

        foreach ([$towerA, $towerB] as $building) {
            for ($f = 1; $f <= 3; $f++) {
                $floor = Floor::updateOrCreate(
                    ['building_id' => $building->id, 'floor_number' => $f],
                    ['label' => "Level {$f}", 'total_area_sqft' => 9600]
                );
                Unit::updateOrCreate(
                    ['floor_id' => $floor->id, 'unit_number' => "{$building->code}-{$f}01"],
                    [
                        'project_id' => $proj1->id,
                        'building_id' => $building->id,
                        'configuration' => '4 BHK Sky Villa',
                        'carpet_area_sqft' => 2850,
                        'super_builtup_area_sqft' => 4850,
                        'price' => 54000000,
                        'currency' => 'INR',
                        'facing' => 'East',
                        'availability_status' => $f === 1 ? 'reserved' : 'available',
                    ]
                );
            }
        }

        FloorPlan::updateOrCreate(
            ['plannable_type' => Project::class, 'plannable_id' => $proj1->id, 'label' => 'Wing A — 4 BHK Sky Villa'],
            ['area_sqft' => 4850, 'configuration' => '4 Suites, Double-Height Living, Private Lift Lobby', 'notes' => 'RERA Approved Typical Floor Plate']
        );
        ThreeDAsset::updateOrCreate(
            ['modelable_type' => Project::class, 'modelable_id' => $proj1->id, 'title' => 'Aurelia Massing & Courtyard Model'],
            ['format' => 'glb', 'disk' => 'public', 'file_path' => '3d/aurelia-courtyard.glb', 'file_url' => '/images/hero-architecture.jpg', 'poster_url' => '/images/hero-architecture.jpg']
        );

        $proj2 = Project::updateOrCreate(
            ['slug' => 'meridian-one-commercial-prahlad-nagar'],
            [
                'name' => 'Meridian One Tower',
                'builder_id' => $builder2->id,
                'location_id' => $locPrahlad->id,
                'project_type' => 'Commercial',
                'status' => 'Ready to Move',
                'rera_number' => 'PR/GJ/AHMEDABAD/AHMEDABAD CITY/AUDA/CAA08912/010126',
                'configurations' => 'Grade-A Office Plates & Flagship Retail',
                'min_price' => 28000000,
                'max_price' => 145000000,
                'currency' => 'INR',
                'min_area_sqft' => 2800,
                'max_area_sqft' => 18000,
                'tagline' => 'Brushed bronze fins and column-free corporate plates on SG Highway.',
                'description' => 'Institutional-grade commercial tower with destination dispatch elevators, travertine arrival lobby, and 100% power redundancy.',
                'hero_image_url' => '/images/commercial-tower.jpg',
                'amenities_summary' => ['Double-Height Travertine Lobby', 'Destination Dispatch Lifts', '100% Power Backup'],
                'is_featured' => true,
                'has_3d_experience' => true,
            ]
        );

        $typePenthouse = PropertyType::where('slug', 'penthouse')->firstOrFail();
        $typeVilla = PropertyType::where('slug', 'villa-bungalow')->firstOrFail();
        $typeSky = PropertyType::where('slug', 'sky-residence')->firstOrFail();
        $typeOffice = PropertyType::where('slug', 'grade-a-office')->firstOrFail();
        $typeRetail = PropertyType::where('slug', 'retail-showroom')->firstOrFail();

        $propertiesData = [
            [
                'title' => 'The Courtyard Sky Residence',
                'slug' => 'ambli-courtyard-sky-residence',
                'purpose' => 'sale',
                'property_type_id' => $typePenthouse->id,
                'location_id' => $locAmbli->id,
                'builder_id' => $builder1->id,
                'project_id' => $proj1->id,
                'price' => 54000000,
                'price_display' => '₹5.40 Cr',
                'bhk' => '4 BHK',
                'area_sqft' => 4850,
                'carpet_area_sqft' => 2850,
                'availability_status' => 'available',
                'is_featured' => true,
                'hero_image_url' => '/images/residential-sanctuary.jpg',
                'summary' => 'Double-height 4 BHK sky residence with private elevator foyer along Ambli–Bopal Road.',
                'description' => 'Designed for cross-ventilation and natural daylight, featuring travertine flooring, teak-lined veranda decks, and uninterrupted green views.',
                'specifications' => [
                    ['label' => 'Configuration', 'value' => '4 BHK + Private Terrace'],
                    ['label' => 'Super Built-Up Area', 'value' => '4,850 sq.ft.'],
                    ['label' => 'Orientation', 'value' => 'East–North Cross-Ventilated'],
                    ['label' => 'Parking Allocation', 'value' => '3 Covered Bays'],
                ],
            ],
            [
                'title' => 'SBR Travertine Courtyard Villa',
                'slug' => 'sbr-travertine-villa-estate',
                'purpose' => 'sale',
                'property_type_id' => $typeVilla->id,
                'location_id' => $locSbr->id,
                'builder_id' => $builder1->id,
                'project_id' => null,
                'price' => 87500000,
                'price_display' => '₹8.75 Cr',
                'bhk' => '5 BHK',
                'area_sqft' => 6200,
                'carpet_area_sqft' => 4100,
                'availability_status' => 'pre-launch',
                'is_featured' => true,
                'hero_image_url' => '/images/ahmedabad-courtyard.jpg',
                'summary' => 'Independent 5 BHK courtyard bungalow with carved stone jaali screens off Sindhu Bhavan Road.',
                'description' => 'Climate-responsive Ahmedabad courtyard architecture featuring a central reflecting water court and private lift shaft.',
                'specifications' => [
                    ['label' => 'Configuration', 'value' => '5 BHK Independent Villa'],
                    ['label' => 'Plot & Built Area', 'value' => '6,200 sq.ft.'],
                    ['label' => 'Courtyard Feature', 'value' => 'Central Water Court & Jaali'],
                ],
            ],
            [
                'title' => 'Prahlad Nagar Grade-A Corporate Floor',
                'slug' => 'prahlad-nagar-grade-a-corporate-floor',
                'purpose' => 'commercial',
                'property_type_id' => $typeOffice->id,
                'location_id' => $locPrahlad->id,
                'builder_id' => $builder2->id,
                'project_id' => $proj2->id,
                'price' => 48600000,
                'price_display' => '₹4.86 Cr / Lease Available',
                'bhk' => 'Commercial',
                'area_sqft' => 5400,
                'carpet_area_sqft' => 3600,
                'availability_status' => 'lease-ready',
                'is_featured' => true,
                'hero_image_url' => '/images/commercial-tower.jpg',
                'summary' => 'Contiguous 5,400 sq.ft. Grade-A corporate floor plate on the SG Highway business belt.',
                'description' => 'Column-free commercial floor plate with 12.5 ft clear slab height and 100% power backup.',
                'specifications' => [
                    ['label' => 'Asset Class', 'value' => 'Grade-A Corporate Office'],
                    ['label' => 'Floor Plate', 'value' => '5,400 sq.ft. Contiguous'],
                    ['label' => 'Power Backup', 'value' => '100% DG Redundancy'],
                ],
            ],
            [
                'title' => 'Thaltej Sanctuary Residence',
                'slug' => 'thaltej-executive-3bhk-residence',
                'purpose' => 'rent',
                'property_type_id' => $typeSky->id,
                'location_id' => $locThaltej->id,
                'builder_id' => $builder1->id,
                'project_id' => null,
                'price' => 145000,
                'price_display' => '₹1.45 Lakh / Month',
                'bhk' => '3 BHK',
                'area_sqft' => 2650,
                'carpet_area_sqft' => 1720,
                'availability_status' => 'lease-ready',
                'is_featured' => false,
                'hero_image_url' => '/images/hero-architecture.jpg',
                'summary' => 'Semi-furnished 3 BHK executive residence for long-term corporate leasing in Thaltej.',
                'description' => 'Refined family residence with landscaped central lawn access and 2 covered parking bays.',
                'specifications' => [
                    ['label' => 'Configuration', 'value' => '3 BHK + Study'],
                    ['label' => 'Area', 'value' => '2,650 sq.ft.'],
                    ['label' => 'Lease Tenure', 'value' => 'Minimum 11 / 24 Months'],
                ],
            ],
            [
                'title' => 'Science City Pavilion Residence',
                'slug' => 'science-city-pavilion-4bhk',
                'purpose' => 'sale',
                'property_type_id' => $typeSky->id,
                'location_id' => $locScience->id,
                'builder_id' => $builder1->id,
                'project_id' => null,
                'price' => 32500000,
                'price_display' => '₹3.25 Cr',
                'bhk' => '4 BHK',
                'area_sqft' => 3550,
                'carpet_area_sqft' => 2300,
                'availability_status' => 'available',
                'is_featured' => false,
                'hero_image_url' => '/images/residential-sanctuary.jpg',
                'summary' => 'Spacious 4 BHK residence in Ahmedabad’s Science City corridor with wrap-around sunset deck.',
                'description' => 'Contemporary family residence with indoor lap pool, co-working lounge, and landscaped gardens.',
                'specifications' => [
                    ['label' => 'Configuration', 'value' => '4 BHK Family Residence'],
                    ['label' => 'Area', 'value' => '3,550 sq.ft.'],
                ],
            ],
            [
                'title' => 'SG Highway Flagship Retail Showroom',
                'slug' => 'sg-highway-flagship-retail-showroom',
                'purpose' => 'commercial',
                'property_type_id' => $typeRetail->id,
                'location_id' => $locGift->id,
                'builder_id' => $builder2->id,
                'project_id' => $proj2->id,
                'price' => 98000000,
                'price_display' => '₹9.80 Cr',
                'bhk' => 'Commercial',
                'area_sqft' => 7800,
                'carpet_area_sqft' => 5200,
                'availability_status' => 'available',
                'is_featured' => false,
                'hero_image_url' => '/images/commercial-tower.jpg',
                'summary' => 'Double-height 7,800 sq.ft. highway-facing retail showroom along SG Highway.',
                'description' => 'High-visibility ground + mezzanine retail space with dedicated valet drop-off.',
                'specifications' => [
                    ['label' => 'Asset Class', 'value' => 'High-Street Flagship Retail'],
                    ['label' => 'Area', 'value' => '7,800 sq.ft. Ground + Mezzanine'],
                ],
            ],
        ];

        $allAmenityIds = Amenity::pluck('id')->all();
        foreach ($propertiesData as $pData) {
            $prop = Property::updateOrCreate(['slug' => $pData['slug']], $pData);
            $prop->amenities()->sync(array_slice($allAmenityIds, 0, 5));

            PropertyMedia::updateOrCreate(
                ['mediable_type' => Property::class, 'mediable_id' => $prop->id, 'url' => $pData['hero_image_url']],
                [
                    'media_type' => 'image',
                    'disk' => 'public',
                    'path' => ltrim($pData['hero_image_url'], '/'),
                    'title' => $prop->title . ' Primary View',
                    'is_primary' => true,
                    'sort_order' => 1,
                ]
            );

            FloorPlan::updateOrCreate(
                ['plannable_type' => Property::class, 'plannable_id' => $prop->id, 'label' => 'Primary Floor Plan'],
                [
                    'area_sqft' => $prop->area_sqft,
                    'configuration' => $prop->bhk . ' Architectural Layout',
                    'notes' => 'Verified RERA floor plan schematic.',
                ]
            );
        }

        // Blog Posts
        BlogPost::updateOrCreate(
            ['slug' => 'architectural-evolution-west-ahmedabad'],
            [
                'title' => "The Architectural Evolution of West Ahmedabad's Luxury Corridors",
                'category' => 'Architecture & Urbanism',
                'author_id' => $admin->id,
                'read_time' => '5 min read',
                'excerpt' => 'How Sindhu Bhavan Road and Ambli–Bopal are shifting toward low-density, climate-responsive residences.',
                'image_url' => '/images/ahmedabad-courtyard.jpg',
                'sections' => [
                    [
                        'heading' => 'Beyond Vertical Density',
                        'body' => 'Discerning homeowners in Ahmedabad increasingly prioritize natural cross-ventilation, shaded verandas, and quiet acoustic separation over sheer tower height.',
                    ],
                    [
                        'heading' => 'What to Evaluate Before Acquiring',
                        'body' => 'Examine floor-plate efficiency, elevator-to-apartment ratios, solar orientation, and GUJRERA documentation.',
                    ],
                ],
                'is_published' => true,
                'published_at' => now()->subDays(5),
            ]
        );

        BlogPost::updateOrCreate(
            ['slug' => 'grade-a-commercial-outlook-sg-highway'],
            [
                'title' => 'Evaluating Grade-A Commercial Plates Along SG Highway & GIFT',
                'category' => 'Commercial Intelligence',
                'author_id' => $admin->id,
                'read_time' => '4 min read',
                'excerpt' => 'Key spatial, structural, and connectivity benchmarks for corporate occupiers in Ahmedabad.',
                'image_url' => '/images/commercial-tower.jpg',
                'sections' => [
                    [
                        'heading' => 'The Flight to Quality',
                        'body' => 'Modern enterprises consolidate into buildings offering high-efficiency column grids, abundant daylight, and destination-dispatch elevators.',
                    ],
                ],
                'is_published' => true,
                'published_at' => now()->subDays(2),
            ]
        );

        // Testimonials
        Testimonial::updateOrCreate(
            ['client_name' => 'Vikram & Nidhi Desai', 'context' => 'Residential Acquisition — Ambli–Bopal'],
            [
                'quote' => 'Shreeji Realtors approached our home search with architectural rigor and complete RERA transparency.',
                'rating' => 5,
                'is_verified' => true,
                'is_featured' => true,
            ]
        );

        // Website Settings
        WebsiteSetting::updateOrCreate(
            ['key' => 'brand_contact'],
            [
                'group' => 'contact',
                'value' => [
                    'company' => 'Shreeji Realtors',
                    'tagline' => 'Where Life Finds Its Address.',
                    'address' => 'Corporate Advisory Suite, Sindhu Bhavan Road, Bodakdev, Ahmedabad, Gujarat 380054',
                    'phone' => '+91 79 4000 1000',
                    'email' => 'advisory@shreejirealtors.com',
                    'currency' => 'INR',
                ],
            ]
        );
    }
}
