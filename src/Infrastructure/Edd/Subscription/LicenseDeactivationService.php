<?php

/**
 * License deactivation service for EDD subscriptions.
 *
 * @package PublishPress\Hub\Infrastructure\Edd\Subscription
 * @author PublishPress
 * @copyright Copyright (c) 2025, PublishPress
 * @license GPL v2 or later
 * @since 1.0.0
 */

declare(strict_types=1);

namespace PublishPress\Hub\Infrastructure\Edd\Subscription;

use PublishPress\Hub\Domain\Plugin\Exception\LicenseDeactivationException;
use PublishPress\Hub\Domain\Plugin\Exception\LicenseServerInvalidResponseException;
use PublishPress\Hub\Infrastructure\Debug\DebugLogService;
use PublishPress\Hub\Infrastructure\Edd\Subscription\Contract\LicenseDeactivationServiceInterface;
use PublishPress\Hub\Infrastructure\Remote\Contract\RemoteServiceInterface;
use PublishPress\Hub\Infrastructure\WP\Options\WPOptionsAdapter;

\defined('ABSPATH') || exit;

class LicenseDeactivationService implements LicenseDeactivationServiceInterface
{
    private string $eddSubscriptionApiUrl;

    private string $siteUrl;

    private RemoteServiceInterface $remoteService;

    private LicenseConnectionDiagnostics $diagnostics;

    /**
     * @var array<string, string>
     */
    private array $requestHeaders;

    private const TIMEOUT_IN_SECONDS = 15;

    /**
     * @param string $eddSubscriptionApiUrl The EDD subscription API URL.
     * @param string $siteUrl The site URL.
     * @param RemoteServiceInterface $remoteService The remote service.
     * @param array<string, string> $requestHeaders The request headers.
     * @since 1.0.0
     */
    public function __construct(
        string $eddSubscriptionApiUrl,
        string $siteUrl,
        RemoteServiceInterface $remoteService,
        array $requestHeaders,
        ?LicenseConnectionDiagnostics $diagnostics = null
    ) {
        $this->eddSubscriptionApiUrl = $eddSubscriptionApiUrl;
        $this->siteUrl = $siteUrl;
        $this->remoteService = $remoteService;
        $this->requestHeaders = $requestHeaders;
        $options = new WPOptionsAdapter();
        $this->diagnostics = $diagnostics ?? new LicenseConnectionDiagnostics(
            $options,
            new DebugLogService($options),
            defined('PUBLISHPRESS_HUB_VERSION') ? PUBLISHPRESS_HUB_VERSION : ''
        );
    }

    /**
     * Deactivate a license.
     *
     * @param string $licenseKey The license key to deactivate.
     * @param int $downloadId The download ID.
     * @throws LicenseDeactivationException
     * @throws LicenseServerInvalidResponseException
     * @return array<string, mixed> The deactivation response data.
     * @since 1.0.0
     */
    public function deactivateLicense(string $licenseKey, int $downloadId): array
    {
        $operation = 'deactivate_license';

        // Prepare request parameters
        $requestBody = [
            'edd_action' => 'deactivate_license',
            'license' => $licenseKey,
            'item_id' => $downloadId,
            'url' => $this->siteUrl,
        ];

        $requestArgs = [
            'body' => $requestBody,
            'timeout' => self::TIMEOUT_IN_SECONDS,
            'sslverify' => true,
            'headers' => $this->requestHeaders,
        ];

        $response = $this->remoteService->post(
            $this->eddSubscriptionApiUrl,
            $requestArgs
        );

        $data = $this->diagnostics->decode(
            $response,
            $this->remoteService,
            $this->eddSubscriptionApiUrl,
            $operation,
            LicenseDeactivationException::class
        );

        return $data;
    }
}
