<?php

/**
 * Remote access denied exception.
 *
 * @package PublishPress\Hub\Infrastructure\Remote\Exception
 * @author PublishPress
 * @copyright Copyright (c) 2025, PublishPress
 * @license GPL v2 or later
 * @since 1.0.0
 */

declare(strict_types=1);

namespace PublishPress\Hub\Infrastructure\Remote\Exception;

use PublishPress\Hub\Domain\Exception\ExceptionCode;
use PublishPress\Hub\Infrastructure\Edd\Subscription\LicenseConnectionDiagnostics;
use PublishPress\Hub\Infrastructure\Exception\Base\InfrastructureException;

\defined('ABSPATH') || exit;

class RemoteAccessDeniedException extends InfrastructureException
{
    /**
     * @param array<string, mixed> $context The context.
     * @since 1.0.0
     */
    public function __construct(array $context = [])
    {
        parent::__construct(
            ($context['license_connection_failure']['class'] ?? '') === LicenseConnectionDiagnostics::CHALLENGE
                ? esc_html__('A security check blocked the connection to the license server.', 'publishpress-hub')
                : esc_html__('The license server refused the connection.', 'publishpress-hub'),
            ExceptionCode::REMOTE_ACCESS_DENIED,
            $context
        );
    }
}
