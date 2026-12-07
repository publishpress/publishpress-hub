<?php

/**
 * License connection diagnostics integration tests.
 *
 * @author PublishPress
 * @copyright Copyright (c) 2026, PublishPress
 * @license GPL v2 or later
 * @since 1.2.0
 */

declare(strict_types=1);

namespace Tests\Integration\Infrastructure\Edd\Subscription;

use Codeception\TestCase\WPTestCase;
use PublishPress\Hub\Domain\Plugin\Exception\LicenseServerException;
use PublishPress\Hub\Domain\Plugin\Exception\LicenseServerInvalidResponseException;
use PublishPress\Hub\Infrastructure\Debug\DebugLogService;
use PublishPress\Hub\Infrastructure\Edd\Subscription\LicenseConnectionDiagnostics;
use PublishPress\Hub\Infrastructure\Remote\Contract\RemoteServiceInterface;
use PublishPress\Hub\Infrastructure\Remote\Exception\RemoteAccessDeniedException;
use PublishPress\Hub\Infrastructure\WP\Options\WPOptionsAdapter;
use WP_Error;

class LicenseConnectionDiagnosticsTest extends WPTestCase
{
    private WPOptionsAdapter $options;

    private LicenseConnectionDiagnostics $diagnostics;

    public function setUp(): void
    {
        parent::setUp();

        $this->options = new WPOptionsAdapter();
        $this->options->deleteOption('publishpress_hub_license_connection_failures');
        $this->options->updateOption('publishpress_hub_debug_mode', false);
        $this->diagnostics = new LicenseConnectionDiagnostics(
            $this->options,
            $this->createMock(DebugLogService::class),
            '1.2.0'
        );
    }

    public function testStoresRedactedCloudflareChallengeAndRay(): void
    {
        $remote = $this->createRemote(403, '<title>Just a moment</title> private-license', 'abcdef0123456789-LHR');

        try {
            $this->decode([], $remote);
            $this->fail('Expected the Cloudflare response to be rejected.');
        } catch (RemoteAccessDeniedException $exception) {
            $record = LicenseConnectionDiagnostics::getFailures($this->options)[0];
            $this->assertSame('cloudflare_challenge', $record['class']);
            $this->assertSame('abcdef0123456789-LHR', $record['cf-ray']);
            $this->assertSame('licenses.example.test', $record['host']);
            $this->assertSame('check_license', $record['edd_action']);
            $this->assertStringNotContainsString('private-license', wp_json_encode($record));
            $this->assertSame($record, $exception->getContext()['license_connection_failure']);
        }
    }

    public function testDistinguishesCloudflareBlockFromHttpError(): void
    {
        $cases = [
            [403, 'abcdef0123456789-LHR', RemoteAccessDeniedException::class, 'cloudflare_block'],
            [500, '', LicenseServerInvalidResponseException::class, 'http_error'],
            [200, '', LicenseServerInvalidResponseException::class, 'invalid_body'],
        ];

        foreach ($cases as [$status, $ray, $exceptionClass, $classification]) {
            try {
                $this->decode([], $this->createRemote($status, '', $ray));
                $this->fail('Expected the invalid response to be rejected.');
            } catch (\Exception $exception) {
                $this->assertInstanceOf($exceptionClass, $exception);
                $record = LicenseConnectionDiagnostics::getFailures($this->options)[0];
                $this->assertSame($classification, $record['class']);
                $this->assertSame($status, $record['http_status']);
            }
        }
    }

    public function testRecordsTransportCodeWithoutErrorMessage(): void
    {
        try {
            $this->decode(new WP_Error('http_request_failed', 'Timeout for private-license'), $this->createRemote(0));
            $this->fail('Expected the transport failure to be rejected.');
        } catch (LicenseServerException $exception) {
            $record = LicenseConnectionDiagnostics::getFailures($this->options)[0];
            $this->assertSame('transport_error', $record['class']);
            $this->assertSame('http_request_failed', $record['transport_error_code']);
            $this->assertStringNotContainsString('private-license', $exception->getMessage());
        }
    }

    public function testLicenseRejectionIsAnEddResponse(): void
    {
        $remote = $this->createRemote(200);
        $remote->method('getDecodedBodyFromResponse')->willReturn(['license' => 'invalid']);

        $this->assertSame(['license' => 'invalid'], $this->decode([], $remote));
        $this->assertSame([], LicenseConnectionDiagnostics::getFailures($this->options));
    }

    public function testRetainsOnlyTheTwentyNewestFailures(): void
    {
        for ($status = 500; $status < 522; $status++) {
            try {
                $this->decode([], $this->createRemote($status));
            } catch (LicenseServerInvalidResponseException $exception) {
                continue;
            }

            $this->fail('Expected the server error to be rejected.');
        }

        $records = $this->options->getOption('publishpress_hub_license_connection_failures', []);
        $this->assertSame(range(521, 502), array_column($records, 'http_status'));
        $this->assertSame($records, LicenseConnectionDiagnostics::getFailures($this->options));
    }

    public function testReadingHistoryPrunesOlderSavedFailures(): void
    {
        $option = 'publishpress_hub_license_connection_failures';
        $records = [];
        foreach (range(529, 500) as $status) {
            $records[] = ['http_status' => $status];
        }
        $this->options->updateOption($option, $records, false);

        $recent = LicenseConnectionDiagnostics::getFailures($this->options);

        $this->assertSame(array_slice($records, 0, 20), $recent);
        $this->assertSame($recent, $this->options->getOption($option));
    }

    private function decode(array|WP_Error $response, RemoteServiceInterface $remote): array
    {
        return $this->diagnostics->decode(
            $response,
            $remote,
            'https://licenses.example.test/path?license=private-license',
            'check_license',
            LicenseServerException::class
        );
    }

    private function createRemote(int $status, string $body = '', string $ray = ''): RemoteServiceInterface
    {
        $remote = $this->createMock(RemoteServiceInterface::class);
        $remote->method('getResponseStatusCode')->willReturn($status);
        $remote->method('getResponseBody')->willReturn($body);
        $remote->method('getResponseHeaders')->willReturn([
            'Content-Type' => 'text/html; charset=UTF-8',
            'CF-Ray' => $ray,
        ]);

        return $remote;
    }
}
