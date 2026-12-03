# Contributing to the Hub Usage screen

Register a named callback for the WordPress filter below when your plugin loads. The callback appends a section to the list and returns the list. WordPress applies the filter when an authorized user opens Hub's Usage screen with Usage enabled.

```php
add_filter('publishpress_hub_usage_stats', 'example_register_hub_usage');

function example_register_hub_usage(array $sections): array
{
    $sections[] = [
        'id' => 'example',
        'label' => __('Example Plugin', 'example'),
        'edition' => 'free',
        'items' => [
            [
                'id' => 'published',
                'screen' => 'example_format_usage_count',
                'email' => 'example_format_usage_count',
            ],
        ],
        'count' => 'example_count_usage',
    ];

    return $sections;
}
```

Use the Hub plugin family slug for the section ID. Section and item IDs can contain lowercase letters, digits, underscores, and hyphens. Supply one to eight distinct items and aim for three or fewer. Set the edition to `free` or `pro`. Hub gives Pro precedence when both editions register the same family.

Implement the count callback with no arguments. Return one non-negative integer per item ID, including zero. Use efficient aggregate queries and avoid scanning full content or exposing personal data. The section label and both item formatters should produce translated plain text. Formatters receive the integer count and should handle plurals. The email formatter is reserved for a future feature.

Hub caches only counts for up to 12 hours and formats them in the current admin language. Refresh clears the cache. Disabling Usage clears the cache and removes the screen. A deactivated plugin's section disappears from the screen. Counts stay on the site.
