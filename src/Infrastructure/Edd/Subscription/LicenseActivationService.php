<?php

/**
 * License activation service for EDD subscriptions.
 *
 * @package PublishPress\Hub\Infrastructure\Edd\Subscription
 * @author PublishPress
 * @copyright Copyright (c) 2025, PublishPress
 * @license GPL v2 or later
 * @since 1.0.0
 */

declare(strict_types=1);

namespace PublishPress\Hub\Infrastructure\Edd\Subscription;

use PublishPress\Hub\Domain\Plugin\Exception\LicenseActivationException;
use PublishPress\Hub\Domain\Plugin\Exception\LicenseServerInvalidResponseException;
use PublishPress\Hub\Infrastructure\Cache\Contract\CacheServiceInterface;
use PublishPress\Hub\Infrastructure\Debug\DebugLogService;
use PublishPress\Hub\Infrastructure\Edd\Subscription\Contract\LicenseActivationServiceInterface;
use PublishPress\Hub\Infrastructure\Remote\Contract\RemoteServiceInterface;
use PublishPress\Hub\Infrastructure\WP\Options\WPOptionsAdapter;

\defined('ABSPATH') || exit;

class LicenseActivationService implements LicenseActivationServiceInterface
{
    private string $eddSubscriptionApiUrl;

    private string $siteUrl;

    private RemoteServiceInterface $remoteService;

    private LicenseConnectionDiagnostics $diagnostics;

    private CacheServiceInterface $cacheService;

    /**
     * @var array<string, string>
     */
    private array $requestHeaders;

    private const CACHE_TTL_IN_SECONDS = 10;

    private const TIMEOUT_IN_SECONDS = 15;

    /**
     * @param string $eddSubscriptionApiUrl The EDD subscription API URL.
     * @param string $siteUrl The site URL.
     * @param RemoteServiceInterface $remoteService The remote service.
     * @param CacheServiceInterface $cacheService The cache service.
     * @param array<string, string> $requestHeaders The request headers.
     * @since 1.0.0
     */
    public function __construct(
        string $eddSubscriptionApiUrl,
        string $siteUrl,
        RemoteServiceInterface $remoteService,
        CacheServiceInterface $cacheService,
        array $requestHeaders,
        ?LicenseConnectionDiagnostics $diagnostics = null
    ) {
        $this->eddSubscriptionApiUrl = $eddSubscriptionApiUrl;
        $this->siteUrl = $siteUrl;
        $this->remoteService = $remoteService;
        $this->cacheService = $cacheService;
        $this->requestHeaders = $requestHeaders;
        $options = new WPOptionsAdapter();
        $this->diagnostics = $diagnostics ?? new LicenseConnectionDiagnostics(
            $options,
            new DebugLogService($options),
            defined('PUBLISHPRESS_HUB_VERSION') ? PUBLISHPRESS_HUB_VERSION : ''
        );
    }

    /**
     * Activate a license.
     *
     * @param string $licenseKey The license key to activate.
     * @param int $downloadId The download ID.
     * @param bool $force Whether to bypass cache and force activation.
     * @throws LicenseActivationException
     * @throws LicenseServerInvalidResponseException
     * @return array<string, mixed> The activation response data.
     * @since 1.0.0
     */
    public function activateLicense(string $licenseKey, int $downloadId, bool $force = false): array
    {
        // Cache key combines license key and download ID to ensure unique cache per license-product pair
        $cacheKey = md5("edd_activate_license_{$licenseKey}_$downloadId");
        $operation = 'activate_license';

        // Check cache first to avoid unnecessary API calls
        // Activation responses are cached briefly to handle rapid repeated activation attempts
        $data = $this->cacheService->get($cacheKey);

        if (empty($data) || $force) {
            // Build EDD Software Licensing API request
            // The 'url' parameter associates this activation with the current site
            $requestBody = [
                'edd_action' => 'activate_license',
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

            // POST request because activation modifies server state (records site activation)
            $response = $this->remoteService->post(
                $this->eddSubscriptionApiUrl,
                $requestArgs
            );

            $data = $this->diagnostics->decode(
                $response,
                $this->remoteService,
                $this->eddSubscriptionApiUrl,
                $operation,
                LicenseActivationException::class
            );

            // Cache successful response to prevent duplicate activation attempts
            // Short TTL (10 seconds) allows quick retry if user clicks button multiple times
            $this->cacheService->set($cacheKey, $data, self::CACHE_TTL_IN_SECONDS);
        }

        return $data;
    }
}
