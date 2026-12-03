# Contributing to the Hub Usage screen

Register a named callback for the WordPress filter below when your plugin loads. The callback appends a section to the list and returns the list. WordPress applies the filter when an authorized user opens Hub's Usage screen with Usage enabled.

Append the section below in your filter callback. This is the Authors Pro example from [Anderson's implementation guide](https://github.com/publishpress/publishpress-hub/issues/270#issuecomment-7291141951).

```php
[
    'id' => 'authors',
    'label' => __('Authors', 'publishpress-authors'),
    'edition' => 'pro',
    'items' => [
        [
            'id' => 'author_count',
            'screen' => static function (int $value): string {
                return sprintf(
                    _n('%d author on this site.', '%d authors on this site.', $value, 'publishpress-authors'),
                    $value
                );
            },
            'email' => static function (int $value): string {
                return sprintf(
                    _n('Authors: %d author.', 'Authors: %d authors.', $value, 'publishpress-authors'),
                    $value
                );
            },
        ],
    ],
    'count' => static function (): array {
        return [
            'author_count' => 12,
        ];
    },
]
```

Use the Hub plugin family slug for the section ID. Section and item IDs can contain lowercase letters, digits, underscores, and hyphens. Supply one to eight distinct items and aim for three or fewer. Set the edition to `free` or `pro`. Hub gives Pro precedence when both editions register the same family.

Implement the count callback with no arguments. Return one non-negative integer per item ID, including zero. Use efficient aggregate queries and avoid scanning full content or exposing personal data. The section label and both item formatters should produce translated plain text. Formatters receive the integer count and should handle plurals. The email formatter is reserved for a future feature.

Hub caches only counts for up to 12 hours and formats them in the current admin language. Refresh clears the cache. Disabling Usage clears the cache and removes the screen. A deactivated plugin's section disappears from the screen. Counts stay on the site.
