<?php

/**
 * Clears the local license connection failure history.
 *
 * @author PublishPress
 * @copyright Copyright (c) 2026, PublishPress
 * @license GPL v2 or later
 * @since 1.2.0
 */

declare(strict_types=1);

namespace PublishPress\Hub\Application\UseCase\Settings;

use PublishPress\Hub\Application\UseCase\Contract\UseCaseInterface;
use PublishPress\Hub\Infrastructure\Edd\Subscription\LicenseConnectionDiagnostics;
use PublishPress\Hub\Infrastructure\WP\Options\Contract\WPOptionsAdapterInterface;
use WP_REST_Request;

\defined('ABSPATH') || exit;

class ClearLicenseConnectionHistoryUseCase implements UseCaseInterface
{
    public function __construct(private WPOptionsAdapterInterface $options)
    {
    }

    public function execute(WP_REST_Request $request): array
    {
        LicenseConnectionDiagnostics::clearFailures($this->options);

        return ['success' => true];
    }
}
