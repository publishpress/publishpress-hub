<?php

/**
 * Collect and format local Usage counts.
 *
 * @author PublishPress
 * @copyright Copyright (c) 2026, PublishPress
 * @license GPL v2 or later
 * @since 1.2.0
 */

declare(strict_types=1);

namespace PublishPress\Hub\Application\Service\Usage;

use PublishPress\Hub\Domain\Plugin\Contract\PluginFamilyRepositoryInterface;
use PublishPress\Hub\Infrastructure\WP\Options\Contract\WPOptionsAdapterInterface;
use Throwable;

\defined('ABSPATH') || exit;

class UsageService
{
    public const OPTION = 'publishpress_hub_usage_enabled';

    private const CACHE = 'publishpress_hub_usage_counts';

    private PluginFamilyRepositoryInterface $families;

    private WPOptionsAdapterInterface $optionsAdapter;

    /**
     * @since 1.2.0
     */
    public function __construct(
        PluginFamilyRepositoryInterface $families,
        WPOptionsAdapterInterface $optionsAdapter
    ) {
        $this->optionsAdapter = $optionsAdapter;
        $this->families = $families;
    }

    /**
     * @since 1.2.0
     */
    public function isEnabled(): bool
    {
        return (bool) $this->optionsAdapter->getOption(self::OPTION, true);
    }

    /**
     * @since 1.2.0
     */
    public function clearCache(): void
    {
        delete_transient(self::CACHE);
    }

    /**
     * @since 1.2.0
     */
    public function getSections(): array
    {
        if (! $this->isEnabled()) {
            return [];
        }

        $registrations = apply_filters('publishpress_hub_usage_stats', []);
        $sections = [];

        foreach (is_array($registrations) ? $registrations : [] as $section) {
            if (! $this->isValidSection($section)) {
                continue;
            }

            $id = $section['id'];
            if (! isset($sections[$id]) || $sections[$id]['edition'] === 'free' && $section['edition'] === 'pro') {
                $sections[$id] = $section;
            }
        }

        $order = array_flip($this->families->getAllFamilySlugs());
        uasort($sections, static function (array $first, array $second) use ($order): int {
            $firstPosition = $order[$first['id']] ?? PHP_INT_MAX;
            $secondPosition = $order[$second['id']] ?? PHP_INT_MAX;

            return ($firstPosition <=> $secondPosition)
                ?: strcasecmp($first['label'], $second['label'])
                ?: strcmp($first['id'], $second['id']);
        });

        $cacheKeys = [];
        foreach ($sections as $id => $section) {
            $itemIds = array_column($section['items'], 'id');
            sort($itemIds, SORT_STRING);
            $cacheKeys[$id] = $id . ':' . $section['edition'] . ':' . implode(',', $itemIds);
        }

        $counts = get_transient(self::CACHE);
        if (
            ! is_array($counts)
            || array_diff($cacheKeys, array_keys($counts))
            || array_diff(array_keys($counts), $cacheKeys)
        ) {
            $counts = [];
            foreach ($sections as $id => $section) {
                $counts[$cacheKeys[$id]] = $this->countSection($section);
            }

            if ($counts !== []) {
                set_transient(self::CACHE, $counts, 12 * HOUR_IN_SECONDS);
            } else {
                $this->clearCache();
            }
        }

        $result = [];
        foreach ($sections as $id => $section) {
            $values = $counts[$cacheKeys[$id]];
            $lines = [];

            try {
                foreach ($section['items'] as $item) {
                    if (! isset($values[$item['id']])) {
                        continue 2;
                    }

                    $line = ($item['screen'])($values[$item['id']]);
                    if (! $this->isPlainText($line)) {
                        continue 2;
                    }

                    $lines[] = [
                        'id' => $item['id'],
                        'text' => $line,
                        'count' => $values[$item['id']],
                    ];
                }
            } catch (Throwable $exception) {
                continue;
            }

            $family = $this->families->findFamilyBySlug($section['id']);
            $result[] = [
                'id' => $section['id'],
                'label' => $section['label'],
                'iconPath' => $family ? $family->getIconPath() : null,
                'lines' => $lines,
            ];
        }

        return $result;
    }

    /**
     * @since 1.2.0
     */
    private function isValidSection($section): bool
    {
        if (
            ! is_array($section)
            || ! $this->isValidId($section['id'] ?? null)
            || ! $this->isPlainText($section['label'] ?? null)
            || ! in_array($section['edition'] ?? null, ['free', 'pro'], true)
            || ! is_callable($section['count'] ?? null)
        ) {
            return false;
        }

        $items = $section['items'] ?? null;
        if (! is_array($items) || count($items) < 1 || count($items) > 8 || $items !== array_values($items)) {
            return false;
        }

        $ids = [];
        foreach ($items as $item) {
            if (
                ! is_array($item)
                || ! $this->isValidId($item['id'] ?? null)
                || isset($ids[$item['id']]) || ! is_callable($item['screen'] ?? null)
                || ! is_callable($item['email'] ?? null)
            ) {
                return false;
            }

            $ids[$item['id']] = true;
        }

        return true;
    }

    /**
     * @since 1.2.0
     */
    private function countSection(array $section): array
    {
        try {
            $values = ($section['count'])();
        } catch (Throwable $exception) {
            return [];
        }

        if (! is_array($values) || count($values) !== count($section['items'])) {
            return [];
        }

        foreach ($section['items'] as $item) {
            $value = $values[$item['id']] ?? null;
            if (! is_int($value) || $value < 0) {
                return [];
            }
        }

        return $values;
    }

    /**
     * @since 1.2.0
     */
    private function isValidId($id): bool
    {
        return is_string($id) && preg_match('/\A[a-z0-9_-]+\z/', $id) === 1;
    }

    /**
     * @since 1.2.0
     */
    private function isPlainText($text): bool
    {
        return is_string($text) && trim($text) !== '' && wp_strip_all_tags($text) === $text;
    }
}
