<?php

namespace Database\Factories;

use App\Models\Location;
use App\Models\Property;
use App\Models\PropertyType;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Property>
 */
class PropertyFactory extends Factory
{
    protected $model = Property::class;

    public function definition(): array
    {
        $title = $this->faker->words(3, true) . ' Residence';
        return [
            'title' => Str::title($title),
            'slug' => Str::slug($title) . '-' . $this->faker->unique()->numberBetween(100, 9999),
            'purpose' => $this->faker->randomElement(['sale', 'rent', 'commercial']),
            'property_type_id' => PropertyType::query()->value('id') ?? 1,
            'location_id' => Location::query()->value('id') ?? 1,
            'price' => $this->faker->numberBetween(20000000, 90000000),
            'price_display' => '₹4.50 Cr',
            'currency' => 'INR',
            'bhk' => '4 BHK',
            'area_sqft' => $this->faker->numberBetween(2200, 6500),
            'availability_status' => 'available',
            'is_featured' => false,
            'is_published' => true,
            'hero_image_url' => '/images/hero-architecture.jpg',
            'summary' => $this->faker->sentence(14),
            'description' => $this->faker->paragraph(3),
        ];
    }
}
