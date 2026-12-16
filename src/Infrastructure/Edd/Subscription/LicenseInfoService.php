<?php

/**
 * License info service for EDD subscriptions.
 *
 * @package PublishPress\Hub\Infrastructure\Edd\Subscription
 * @author PublishPress
 * @copyright Copyright (c) 2025, PublishPress
 * @license GPL v2 or later
 * @since 1.0.0
 */

declare(strict_types=1);

namespace PublishPress\Hub\Infrastructure\Edd\Subscription;

use PublishPress\Hub\Domain\Plugin\Exception\LicenseServerException;
use PublishPress\Hub\Domain\Plugin\Exception\LicenseServerInvalidResponseException;
use PublishPress\Hub\Infrastructure\Cache\Contract\CacheServiceInterface;
use PublishPress\Hub\Infrastructure\Debug\DebugLogService;
use PublishPress\Hub\Infrastructure\Edd\Subscription\Contract\LicenseInfoServiceInterface;
use PublishPress\Hub\Infrastructure\Remote\Contract\RemoteServiceInterface;
use PublishPress\Hub\Infrastructure\WP\Options\WPOptionsAdapter;

\defined('ABSPATH') || exit;

class LicenseInfoService implements LicenseInfoServiceInterface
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
     * Get the license information.
     *
     * @param string $licenseKey The license key.
     * @param int $downloadId The download ID.
     * @param bool $force Whether to bypass cache and force license info retrieval.
     * @throws LicenseServerException
     * @throws LicenseServerInvalidResponseException
     * @return array<string, mixed> The license information.
     * @since 1.0.0
     */
    public function getLicenseInfo(string $licenseKey, int $downloadId, bool $force = false): array
    {
        // Create unique cache key per license-product combination
        $cacheKey = md5('edd_check_license_' . $licenseKey . '_' . $downloadId);
        $operation = 'check_license';

        // Return cached data unless force refresh is requested
        // Cache prevents excessive API calls during scheduled validation
        $data = $this->cacheService->get($cacheKey);

        if (!empty($data) && !$force) {
            return $data;
        }

        // Build EDD Software Licensing API request for license status check
        // This is a read-only operation that returns license details without modifying state
        $requestBody = [
            'edd_action' => 'check_license',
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

        // GET request because we're only retrieving information, not modifying state
        $response = $this->remoteService->get(
            $this->eddSubscriptionApiUrl,
            $requestArgs
        );

        $data = $this->diagnostics->decode(
            $response,
            $this->remoteService,
            $this->eddSubscriptionApiUrl,
            $operation,
            LicenseServerException::class
        );

        // Cache the response to reduce API load
        // Short TTL (10 seconds) ensures relatively fresh data while preventing API abuse
        $this->cacheService->set($cacheKey, $data, self::CACHE_TTL_IN_SECONDS);

        return $data;
    }
}
