<?php

/**
 * License handlers family map.
 *
 * @package PublishPress\Hub\Infrastructure\License
 * @author PublishPress
 * @copyright Copyright (c) 2025, PublishPress
 * @license GPL v2 or later
 * @since 1.0.0
 */

declare(strict_types=1);

namespace PublishPress\Hub\Infrastructure\License;

use PublishPress\Hub\Infrastructure\License\Handlers\RawStringHandler;
use PublishPress\Hub\Infrastructure\License\Handlers\GroupedLicenseHandler;
use PublishPress\Hub\Infrastructure\License\Handlers\SerializedArrayHandler;
use PublishPress\Hub\Infrastructure\License\Handlers\SerializedObjectHandler;

\defined('ABSPATH') || exit;

return [
    'cart' => [
        GroupedLicenseHandler::class,
        '_ppcart_pro_license',
        [
            ['_ppcart_pro_license_key', '_ppcart_pro_license_status'],
            ['_sc_pro_license_key', '_sc_pro_license_status'],
        ],
    ],
    'taxonomies' => [
        GroupedLicenseHandler::class,
        'taxopress_license',
        [['taxopress_license_key', 'taxopress_license_status']],
    ],
    'tag-groups' => [
        GroupedLicenseHandler::class,
        'tag_groups_license',
        [['tag_groups_license_key', 'tag_groups_license_status']],
        true,
    ],
    'checklists' => [
        SerializedObjectHandler::class,
        'publishpress_checklists_settings_options',
    ],
    'permissions' => [
        SerializedArrayHandler::class,
        'presspermit_edd_key',
    ],
    'authors' => [
        SerializedObjectHandler::class,
        'multiple_authors_multiple_authors_options',
    ],
    'blocks' => [
        GroupedLicenseHandler::class,
        'advgb_pro_license',
        [['advgb_pro_license_key', 'advgb_pro_license_status']],
    ],
    'capabilities' => [
        SerializedArrayHandler::class,
        'cme_edd_key',
        'license_key',
        'license_status',
        'valid',
        'invalid',
    ],
    'future' => [
        RawStringHandler::class,
        'ppfuturepro_license_key',
        'ppfuturepro_license_status'
    ],
    'planner' => [
        SerializedObjectHandler::class,
        'publishpress_prosettings_options'
    ],
    'revisions' => [
        SerializedArrayHandler::class,
        'rvy_edd_key',
    ],
    'series' => [
        GroupedLicenseHandler::class,
        'ppseries_license',
        [['ppseries_license_key', 'ppseries_license_status']],
    ],
    'shortlinks' => [
        GroupedLicenseHandler::class,
        'publishpress_shortlinks_pro_license',
        [['publishpress_shortlinks_pro_license_key', 'publishpress_shortlinks_pro_license_status']],
    ],
    'statuses' => [
        SerializedArrayHandler::class,
        'publishpress_statuses_edd_key',
    ],
];
