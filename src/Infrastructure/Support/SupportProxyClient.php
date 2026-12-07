<?php

declare(strict_types=1);

namespace PublishPress\Hub\Infrastructure\Support;

use PublishPress\Hub\Infrastructure\Debug\DebugLogService;
use PublishPress\Hub\Infrastructure\Remote\HttpDebugger;
use WP_Error;

\defined('ABSPATH') || exit;

final class SupportProxyClient
{
    private string $eddSubscriptionApiUrl;

    public function __construct(string $eddSubscriptionApiUrl, private ?DebugLogService $debugLog = null)
    {
        $this->eddSubscriptionApiUrl = $eddSubscriptionApiUrl;
    }

    public function request(
        string $path,
        string $licenseKey,
        array $body,
        array $attachments = [],
        ?int $timeout = null
    ) {
        $baseUrl = defined('PUBLISHPRESS_HUB_SUPPORT_PROXY_URL')
            ? PUBLISHPRESS_HUB_SUPPORT_PROXY_URL
            : $this->eddSubscriptionApiUrl;
        $baseUrl = untrailingslashit($baseUrl);

        if (wp_parse_url($baseUrl, PHP_URL_SCHEME) !== 'https' || !wp_parse_url($baseUrl, PHP_URL_HOST)) {
            return new WP_Error(
                'support_proxy_unavailable',
                __('The support service is not configured.', 'publishpress-hub'),
                ['status' => 503]
            );
        }

        $url = $baseUrl . '/wp-json/licensed-support/v1' . $path;
        $contentType = 'application/json';
        $payload = wp_json_encode($body);

        if ($attachments) {
            $boundary = 'publishpress-' . wp_generate_uuid4();
            $contentType = 'multipart/form-data; boundary=' . $boundary;
            $payload = $this->buildMultipartBody($boundary, $body, $attachments);
        }

        $response = wp_remote_post($url, [
            'timeout' => $timeout ?? 35,
            'redirection' => 0,
            'limit_response_size' => strpos($path, '/attachments/') !== false ? 8 * MB_IN_BYTES : 2 * MB_IN_BYTES,
            'headers' => [
                'Accept' => 'application/json',
                'Content-Type' => $contentType,
                'X-PublishPress-License' => $licenseKey,
            ],
            'body' => $payload,
        ]);

        if ($this->debugLog !== null && HttpDebugger::isDebugEnabled()) {
            $this->debugLog->write('SUPPORT PROXY', [
                'time_utc' => gmdate('c'),
                'site_host' => wp_parse_url((string) ($body['site'] ?? ''), PHP_URL_HOST),
                'item_id' => (int) ($body['item_id'] ?? 0),
                'http_status' => is_wp_error($response) ? 0 : wp_remote_retrieve_response_code($response),
            ]);
        }

        if ($path === '/connection-test' && is_wp_error($response)) {
            return new WP_Error('support_probe_transport', '', ['status' => 0, 'stage' => 'transport_error']);
        }

        if (!is_wp_error($response)) {
            $status = wp_remote_retrieve_response_code($response);
            $data = json_decode(wp_remote_retrieve_body($response), true);

            if ($status >= 200 && $status < 300 && is_array($data)) {
                return $data;
            }

            if (in_array($status, [400, 403, 404, 409, 429], true) && is_string($data['message'] ?? null)) {
                $code = ($data['code'] ?? '') === 'support_write_expired' ? 'support_write_expired' : 'support_proxy_rejected';

                $error = ['status' => $status];
                if ($path === '/connection-test') {
                    $stage = $data['data']['stage'] ?? '';
                    $stages = [
                        'edd_unavailable',
                        'license_header_missing',
                        'invalid_site',
                        'invalid_installation',
                        'license_not_recognized',
                        'product_mismatch',
                        'license_inactive',
                        'site_inactive',
                    ];
                    if (in_array($stage, $stages, true)) {
                        $error['stage'] = $stage;
                    } elseif (($data['code'] ?? '') === 'invalid_support_customer') {
                        $error['stage'] = 'invalid_support_customer';
                    } elseif ($status === 429) {
                        $error['stage'] = 'rate_limited';
                    } elseif ($status === 404) {
                        $error['stage'] = 'probe_unavailable';
                    }
                }
                return new WP_Error($code, sanitize_text_field($data['message']), $error);
            }
        }

        if ($path === '/connection-test' && !is_wp_error($response)) {
            return new WP_Error('support_probe_failed', '', [
                'status' => wp_remote_retrieve_response_code($response),
                'stage' => 'probe_failed',
            ]);
        }

        return new WP_Error(
            'support_proxy_failed',
            __('The support service did not complete the request. Please try again shortly.', 'publishpress-hub'),
            ['status' => 502]
        );
    }

    private function buildMultipartBody(string $boundary, array $fields, array $attachments): string
    {
        $parts = [];
        foreach ($fields as $name => $value) {
            $parts[] = 'Content-Disposition: form-data; name="' . $name . '"' . "\r\n\r\n"
                . (is_array($value) ? wp_json_encode($value) : (string) $value);
        }

        foreach ($attachments as $attachment) {
            $name = str_replace(["\r", "\n", '"', '\\'], '-', $attachment['name']);
            $parts[] = 'Content-Disposition: form-data; name="attachments[]"; filename="' . $name . '"' . "\r\n"
                . "Content-Type: application/octet-stream\r\n\r\n" . $attachment['contents'];
        }

        return '--' . $boundary . "\r\n"
            . implode("\r\n--" . $boundary . "\r\n", $parts)
            . "\r\n--" . $boundary . "--\r\n";
    }
}
