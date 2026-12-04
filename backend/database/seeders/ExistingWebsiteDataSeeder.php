<?php

namespace Database\Seeders;

use App\Models\Builder;
use App\Models\Location;
use App\Models\Property;
use App\Models\PropertyType;
use App\Models\WebsiteSetting;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ExistingWebsiteDataSeeder extends Seeder
{
    public const SOURCE_URL = 'https://shreejirealtors.com/';

    public function run(): void
    {
        $extractedAt = now();

        // 1. Company Information & CMS Sections
        $cmsRecords = [
            [
                'key' => 'brand_contact',
                'group' => 'contact',
                'verification_status' => 'verified',
                'value' => [
                    'company' => 'Shreeji Realtors',
                    'business_type' => 'Real estate brokerage and consultancy',
                    'tagline' => 'Where Life Finds Its Address.',
                    'phone' => '+91 89808 00903',
                    'email' => 'info@shreejirealtors.com',
                    'address' => 'FF-123, Sun South Rays, Opp. Shell Petrol Pump, Behind Shaligram Prime, South Bopal, Ahmedabad, Gujarat, 380057, India.',
                    'office_hours' => 'Every day, 10:00 AM to 7:00 PM.',
                    'currency' => 'INR',
                ],
            ],
            [
                'key' => 'company_details',
                'group' => 'cms',
                'verification_status' => 'verified',
                'value' => [
                    'name' => 'Shreeji Realtors',
                    'business_type' => 'Real estate brokerage and consultancy',
                    'tagline' => 'Where Life Finds Its Address.',
                    'market' => 'Ahmedabad, Gujarat, India',
                ],
            ],
            [
                'key' => 'office_hours',
                'group' => 'cms',
                'verification_status' => 'verified',
                'value' => [
                    'schedule' => 'Every day, 10:00 AM to 7:00 PM.',
                ],
            ],
            [
                'key' => 'about_page',
                'group' => 'cms',
                'verification_status' => 'pending_verification',
                'value' => [
                    'headline' => 'Where Life Finds Its Address.',
                    'summary' => 'Shreeji Realtors is a real estate brokerage and consultancy serving buyers, sellers, and tenants across Ahmedabad, Gujarat.',
                    'note' => 'Editable via Admin CMS.',
                ],
            ],
            [
                'key' => 'business_services',
                'group' => 'cms',
                'verification_status' => 'verified',
                'value' => [
                    'Property buying',
                    'Property selling',
                    'Property rentals',
                    'Buyer and seller representation',
                    'Property advisory',
                    'Local market guidance',
                    'Neighbourhood insights',
                    'Property documentation assistance',
                    'Site visit enquiries',
                ],
            ],
            [
                'key' => 'homepage_statistics',
                'group' => 'cms',
                'verification_status' => 'pending_verification',
                'value' => [
                    'claimed_partners' => '18+ Builder Partners (12 named partners imported)',
                ],
            ],
            [
                'key' => 'homepage_banners',
                'group' => 'cms',
                'verification_status' => 'pending_verification',
                'value' => [
                    'hero_headline' => 'Discover Spaces That Inspire Living.',
                    'hero_subtext' => 'Explore exceptional residential and commercial properties with Shreeji Realtors.',
                ],
            ],
            [
                'key' => 'privacy_policy',
                'group' => 'cms',
                'verification_status' => 'pending_verification',
                'value' => [
                    'title' => 'Privacy Policy',
                    'contact_email' => 'info@shreejirealtors.com',
                ],
            ],
            [
                'key' => 'terms_of_service',
                'group' => 'cms',
                'verification_status' => 'pending_verification',
                'value' => [
                    'title' => 'Terms & Conditions',
                ],
            ],
            [
                'key' => 'footer_and_social',
                'group' => 'cms',
                'verification_status' => 'pending_verification',
                'value' => [
                    'phone' => '+91 89808 00903',
                    'email' => 'info@shreejirealtors.com',
                    'address' => 'FF-123, Sun South Rays, Opp. Shell Petrol Pump, Behind Shaligram Prime, South Bopal, Ahmedabad, Gujarat, 380057, India.',
                    'social_links' => [],
                ],
            ],
        ];

        foreach ($cmsRecords as $rec) {
            WebsiteSetting::updateOrCreate(
                ['key' => $rec['key']],
                [
                    'group' => $rec['group'],
                    'value' => $rec['value'],
                    'verification_status' => $rec['verification_status'],
                    'source_url' => self::SOURCE_URL,
                    'extracted_at' => $extractedAt,
                ]
            );
        }

        // 2. Property Search Categories (11 required categories)
        $categories = [
            ['name' => 'Apartment / Flat', 'slug' => 'apartment-flat', 'category' => 'residential'],
            ['name' => 'Villa / Bungalow', 'slug' => 'villa-bungalow', 'category' => 'residential'],
            ['name' => 'Independent House', 'slug' => 'independent-house', 'category' => 'residential'],
            ['name' => 'Plot / Land', 'slug' => 'plot-land', 'category' => 'residential'],
            ['name' => 'Studio', 'slug' => 'studio', 'category' => 'residential'],
            ['name' => 'Penthouse', 'slug' => 'penthouse', 'category' => 'residential'],
            ['name' => 'Farmhouse', 'slug' => 'farmhouse', 'category' => 'residential'],
            ['name' => 'Commercial Office', 'slug' => 'commercial-office', 'category' => 'commercial'],
            ['name' => 'Commercial Shop / Retail', 'slug' => 'commercial-shop-retail', 'category' => 'commercial'],
            ['name' => 'Warehouse / Industrial', 'slug' => 'warehouse-industrial', 'category' => 'commercial'],
            ['name' => 'Other', 'slug' => 'other', 'category' => 'commercial'],
        ];
        foreach ($categories as $cat) {
            PropertyType::updateOrCreate(['slug' => $cat['slug']], $cat);
        }
        $apartmentType = PropertyType::where('slug', 'apartment-flat')->firstOrFail();

        // 3. Ahmedabad Locations from Extracted Properties
        $locationNames = ['Shela', 'Bopal', 'VIP Road', 'South Bopal', 'Ghuma'];
        $locationMap = [];
        foreach ($locationNames as $locName) {
            $loc = Location::updateOrCreate(
                ['slug' => Str::slug($locName)],
                [
                    'name' => $locName,
                    'corridor' => 'West Ahmedabad',
                    'city' => 'Ahmedabad',
                    'state' => 'Gujarat',
                    'country' => 'India',
                    'is_featured' => true,
                ]
            );
            $locationMap[$locName] = $loc;
        }

        // 4. 12 Named Builder Partners (plus 3 property-referenced builders marked 'extracted')
        $namedPartners = [
            'Aadhvan Group',
            'Avyanna Realty',
            'Brothers Group',
            'Dev Life Space',
            'Divine Group',
            'Divyam Procon',
            'Happy Group',
            'Kavisha Group',
            'Mansi Group',
            'Rashmi Group',
            'Resset Group',
            'Sacred Nine Group',
        ];
        $propertyOnlyBuilders = ['Sheladiya Group', 'Samasti Group', 'Shivana Group'];

        $builderMap = [];
        foreach (array_merge($namedPartners, $propertyOnlyBuilders) as $bName) {
            $isNamedPartner = in_array($bName, $namedPartners, true);
            $builder = Builder::updateOrCreate(
                ['slug' => Str::slug($bName)],
                [
                    'name' => $bName,
                    'is_verified' => false,
                    'is_published' => false,
                    'verification_status' => 'pending_verification',
                    'source_url' => self::SOURCE_URL,
                    'extracted_at' => $extractedAt,
                    'source_payload' => [
                        'name' => $bName,
                        'listed_as_partner_on_homepage' => $isNamedPartner,
                        'claimed_total_partners' => '18+ (remaining partners not invented)',
                    ],
                ]
            );
            $builderMap[$bName] = $builder;
        }

        // 5. Nine Extracted Property Inventory Records (ALL unpublished drafts)
        $extractedProperties = [
            [
                'title' => 'Armonia Sky',
                'bhk' => '3 BHK',
                'locality' => 'Shela',
                'min_price' => 5004000,
                'max_price' => 6660000,
                'price_display' => '₹50.04L–₹66.60L',
                'min_area' => 1390,
                'max_area' => 1850,
                'builder' => 'Divyam Procon',
                'availability' => 'New Launch',
            ],
            [
                'title' => 'Good Earth',
                'bhk' => '3 BHK',
                'locality' => 'Bopal',
                'min_price' => 4961000,
                'max_price' => 7011000,
                'price_display' => '₹49.61L–₹70.11L',
                'min_area' => 1210,
                'max_area' => 1710,
                'builder' => 'Resset Group',
                'availability' => 'New Launch',
            ],
            [
                'title' => 'Sacred Shivansh',
                'bhk' => '3 BHK',
                'locality' => 'Shela',
                'min_price' => 4914000,
                'max_price' => 6864000,
                'price_display' => '₹49.14L–₹68.64L',
                'min_area' => 1260,
                'max_area' => 1760,
                'builder' => 'Sacred Nine Group',
                'availability' => 'New Launch',
            ],
            [
                'title' => 'Sheladiya Eris',
                'bhk' => '3 BHK',
                'locality' => 'Shela',
                'min_price' => 4485000,
                'max_price' => 5870000,
                'price_display' => '₹44.85L–₹58.70L',
                'min_area' => 1150,
                'max_area' => 1505,
                'builder' => 'Sheladiya Group',
                'availability' => 'Ready to Move',
            ],
            [
                'title' => 'Samtej Height',
                'bhk' => '4 BHK',
                'locality' => 'VIP Road',
                'min_price' => 17200000,
                'max_price' => null,
                'price_display' => '₹1.72 Cr',
                'min_area' => 3825,
                'max_area' => null,
                'builder' => 'Samasti Group',
                'availability' => 'New Launch',
            ],
            [
                'title' => 'Shivana Aresta',
                'bhk' => '3 BHK',
                'locality' => 'South Bopal',
                'min_price' => 4114000,
                'max_price' => null,
                'price_display' => '₹41.14L',
                'min_area' => 968,
                'max_area' => null,
                'builder' => 'Shivana Group',
                'availability' => 'New Launch',
            ],
            [
                'title' => 'Marvella',
                'bhk' => '3 BHK',
                'locality' => 'Shela',
                'min_price' => 6776000,
                'max_price' => null,
                'price_display' => '₹67.76L',
                'min_area' => 1760,
                'max_area' => null,
                'builder' => 'Avyanna Realty',
                'availability' => 'New Launch',
            ],
            [
                'title' => 'Adhvan Shine',
                'bhk' => '3 BHK',
                'locality' => 'Bopal',
                'min_price' => 6600000,
                'max_price' => 7000000,
                'price_display' => '₹66L–₹70L',
                'min_area' => 1650,
                'max_area' => 1750,
                'builder' => 'Aadhvan Group',
                'availability' => 'Ready to Move',
            ],
            [
                'title' => 'Happy Skyside',
                'bhk' => '3 BHK',
                'locality' => 'Ghuma',
                'min_price' => 7400000,
                'max_price' => null,
                'price_display' => '₹74L',
                'min_area' => 1850,
                'max_area' => null,
                'builder' => 'Happy Group',
                'availability' => 'New Launch',
            ],
        ];

        $requiresVerification = [
            'price',
            'availability_status',
            'description',
            'images',
            'rera_number',
            'possession_date',
            'amenities',
            'coordinates',
        ];

        foreach ($extractedProperties as $item) {
            Property::updateOrCreate(
                ['slug' => Str::slug($item['title'])],
                [
                    'title' => $item['title'],
                    'purpose' => 'sale',
                    'property_type_id' => $apartmentType->id,
                    'location_id' => $locationMap[$item['locality']]->id,
                    'builder_id' => $builderMap[$item['builder']]->id,
                    'price' => $item['min_price'],
                    'max_price' => $item['max_price'],
                    'price_display' => $item['price_display'],
                    'currency' => 'INR',
                    'bhk' => $item['bhk'],
                    'area_sqft' => $item['min_area'],
                    'max_area_sqft' => $item['max_area'],
                    'availability_status' => $item['availability'],
                    'is_featured' => false,
                    'is_published' => false, // NEVER auto-publish unverified extracted data
                    'verification_status' => 'pending_verification',
                    'source_url' => self::SOURCE_URL,
                    'extracted_at' => $extractedAt,
                    'requires_verification_fields' => $requiresVerification,
                    'source_payload' => $item,
                    'rera_number' => null,
                    'hero_image_url' => null,
                    'summary' => null,
                    'description' => null,
                    'latitude' => null,
                    'longitude' => null,
                ]
            );
        }
    }
}
