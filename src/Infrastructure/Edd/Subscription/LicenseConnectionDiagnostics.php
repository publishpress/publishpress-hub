<?php

/**
 * Classifies and records EDD license connection failures.
 *
 * @author PublishPress
 * @copyright Copyright (c) 2026, PublishPress
 * @license GPL v2 or later
 * @since 1.2.0
 */

declare(strict_types=1);

namespace PublishPress\Hub\Infrastructure\Edd\Subscription;

use PublishPress\Hub\Domain\Plugin\Exception\LicenseServerInvalidResponseException;
use PublishPress\Hub\Infrastructure\Debug\DebugLogService;
use PublishPress\Hub\Infrastructure\Remote\Contract\RemoteServiceInterface;
use PublishPress\Hub\Infrastructure\Remote\Exception\RemoteAccessDeniedException;
use PublishPress\Hub\Infrastructure\WP\Options\Contract\WPOptionsAdapterInterface;
use WP_Error;

\defined('ABSPATH') || exit;

class LicenseConnectionDiagnostics
{
    private const OPTION = 'publishpress_hub_license_connection_failures';

    private const LIMIT = 20;

    /** Clears the saved connection failure history. */
    public static function clearFailures(WPOptionsAdapterInterface $options): void
    {
        if (! $options->deleteOption(self::OPTION) && $options->getOption(self::OPTION, []) !== []) {
            throw new \RuntimeException(__('Could not clear license connection history.', 'publishpress-hub'));
        }
    }

    public const CHALLENGE = 'cloudflare_challenge';

    /**
     * @since 1.2.0
     */
    public function __construct(
        private WPOptionsAdapterInterface $options,
        private DebugLogService $debugLog,
        private string $hubVersion
    ) {
    }

    /**
     * Returns the newest failure records first.
     *
     * @since 1.2.0
     */
    public static function getFailures(WPOptionsAdapterInterface $options): array
    {
        $records = $options->getOption(self::OPTION, []);

        if (! is_array($records)) {
            return [];
        }

        if (count($records) > self::LIMIT) {
            $records = array_slice($records, 0, self::LIMIT);
            $options->updateOption(self::OPTION, $records, false);
        }

        return $records;
    }

    /**
     * Decodes an EDD reply or records a sanitized failure and raises the existing exception type.
     *
     * @param class-string<\Throwable> $transportException
     * @since 1.2.0
     */
    public function decode(
        array|WP_Error $response,
        RemoteServiceInterface $remote,
        string $url,
        string $operation,
        string $transportException
    ): array {
        $record = [
            'time_utc' => gmdate('Y-m-d\TH:i:s\Z'),
            'edd_action' => $operation,
            'host' => (string) wp_parse_url($url, PHP_URL_HOST),
            'hub_version' => $this->hubVersion,
        ];

        if (is_wp_error($response)) {
            $code = $this->safeToken($response->get_error_code(), '/\A[a-z][a-z0-9_]{0,39}\z/i');
            $record['class'] = 'transport_error';
            $record['transport_error_code'] = $code;
            $context = $this->recordFailure($record);
            $context['error_message'] = $code === ''
                ? __('This site could not reach the license server.', 'publishpress-hub')
                : sprintf(
                    // translators: %s: WordPress HTTP transport error code.
                    __('This site could not reach the license server. Error code: %s.', 'publishpress-hub'),
                    $code
                );

            throw new $transportException($context);
        }

        $status = $remote->getResponseStatusCode($response);
        if ($status === 200) {
            $data = $remote->getDecodedBodyFromResponse($response);
            if (
                is_array($data) && (
                    isset($data['license'])
                    || ($operation === 'get_version' && (isset($data['new_version']) || isset($data['version'])))
                )
            ) {
                return $data;
            }
        }

        $headers = array_change_key_case($remote->getResponseHeaders($response), CASE_LOWER);
        $ray = $this->safeToken($headers['cf-ray'] ?? null, '/\A[0-9a-f]{1,32}(?:-[A-Z]{3})?\z/i');
        $mitigated = strtolower($this->safeToken($headers['cf-mitigated'] ?? null, '/\Achallenge\z/i'));
        $type = explode(';', is_string($headers['content-type'] ?? null) ? $headers['content-type'] : '', 2)[0];
        $record['http_status'] = $status;
        $record['cf-ray'] = $ray;
        $record['cf-mitigated'] = $mitigated;
        $record['content-type'] = $this->safeToken(trim($type), '#\A[a-z0-9.+-]{1,40}/[a-z0-9.+-]{1,50}\z#i');
        $record['class'] = $status === 200 ? 'invalid_body' : 'http_error';

        if ($status === 403) {
            $body = $remote->getResponseBody($response);
            if (
                $mitigated === 'challenge'
                || stripos($body, '_cf_chl_opt') !== false
                || stripos($body, 'Just a moment') !== false
            ) {
                $record['class'] = self::CHALLENGE;
            } elseif ($ray !== '') {
                $record['class'] = 'cloudflare_block';
            }
        }

        $context = $this->recordFailure($record);
        if ($status === 403) {
            throw new RemoteAccessDeniedException($context);
        }

        throw new LicenseServerInvalidResponseException($context);
    }

    /**
     * @since 1.2.0
     */
    private function safeToken($value, string $pattern): string
    {
        return is_string($value) && preg_match($pattern, $value) === 1 ? $value : '';
    }

    /**
     * @since 1.2.0
     */
    private function recordFailure(array $record): array
    {
        $record = array_filter($record, static fn ($value) => $value !== '');
        $records = self::getFailures($this->options);
        array_unshift($records, $record);
        $this->options->updateOption(self::OPTION, array_slice($records, 0, self::LIMIT), false);

        if ($this->options->getOption('publishpress_hub_debug_mode', false)) {
            $this->debugLog->write('LICENSE CONNECTION FAILURE', $record, false);
        }

        return [
            'operation' => $record['edd_action'],
            'cloudflare_ray_id' => $record['cf-ray'] ?? '',
            'license_connection_failure' => $record,
        ];
    }
}
