<?php

declare(strict_types=1);

namespace Tests\Unit\Infrastructure\License;

use Codeception\Test\Unit;
use PublishPress\Hub\Domain\Plugin\Contract\PluginFamilyInterface;
use PublishPress\Hub\Domain\Plugin\Contract\PluginFamilyRepositoryInterface;
use PublishPress\Hub\Infrastructure\License\PerPluginLicensePersistenceService;
use PublishPress\Hub\Infrastructure\WP\Options\Contract\WPOptionsAdapterInterface;

class GroupedLicensePersistenceTest extends Unit
{
    private array $stored = [];

    /** @dataProvider groupedPlugins */
    public function testActivationSurvivesTheNextRequest(
        string $slug,
        int $id,
        string $option,
        array $legacyOptions,
        bool $asObject
    ): void {
        foreach ([[], (object) []] as $empty) {
            $this->stored = [$option => $empty];
            $service = $this->service($slug, $id);
            $service->storeLicenseKey($id, 'activated-key');
            $service->storeLicenseStatus($id, true);
            $service->storeLicenseExpirationDate($id, '2027-12-16');

            $this->assertSame($asObject, is_object($this->stored[$option]));
            $fields = (array) $this->stored[$option];
            $this->assertSame('activated-key', $fields['license_key']);
            $this->assertSame('valid', $fields['license_status']);

            // Current plugins may delete legacy options during their next bootstrap.
            foreach ($legacyOptions as [$keyOption, $statusOption]) {
                unset($this->stored[$keyOption], $this->stored[$statusOption]);
            }

            $nextRequest = $this->service($slug, $id);
            $this->assertSame('activated-key', $nextRequest->getLicenseKey($id));
            $this->assertTrue($nextRequest->getLicenseStatus($id));
            $this->assertSame('2027-12-16', $nextRequest->getLicenseExpirationDate($id));
        }
    }

    /** @dataProvider groupedPlugins */
    public function testOlderOptionsAreReadAndKeptInSync(
        string $slug,
        int $id,
        string $option,
        array $legacyOptions,
        bool $asObject
    ): void {
        foreach ($legacyOptions as [$keyOption, $statusOption]) {
            $this->stored = [
                $keyOption => 'old-key',
                $statusOption => 'valid',
                $keyOption . '_expiration' => '2027-01-01',
            ];
            $service = $this->service($slug, $id);
            $this->assertSame('old-key', $service->getLicenseKey($id));
            $this->assertTrue($service->getLicenseStatus($id));
            $this->assertSame('2027-01-01', $service->getLicenseExpirationDate($id));

            $service->storeLicenseKey($id, 'new-key');
            $this->assertFalse($service->getLicenseStatus($id));
            $service->storeLicenseStatus($id, true);
            $this->assertSame($asObject, is_object($this->stored[$option]));
            foreach ($legacyOptions as [$mirroredKey, $mirroredStatus]) {
                $this->assertSame('new-key', $this->stored[$mirroredKey]);
                $this->assertSame('valid', $this->stored[$mirroredStatus]);
            }
        }
    }

    /** @dataProvider groupedPlugins */
    public function testNativeResetAndInvalidStatusOverrideStaleLegacyLicense(
        string $slug,
        int $id,
        string $option,
        array $legacyOptions
    ): void {
        foreach ([[], (object) [], ['license_key' => '', 'license_status' => 'invalid']] as $reset) {
            $this->stored = [$option => $reset];
            foreach ($legacyOptions as [$keyOption, $statusOption]) {
                $this->stored[$keyOption] = 'stale-key';
                $this->stored[$statusOption] = 'valid';
            }

            $service = $this->service($slug, $id);
            $this->assertNull($service->getLicenseKey($id));
            $this->assertFalse($service->getLicenseStatus($id));
        }
    }

    /** @dataProvider groupedPlugins */
    public function testDeactivationClearsEveryFormatWithoutRemovingOtherSettings(
        string $slug,
        int $id,
        string $option,
        array $legacyOptions
    ): void {
        $this->stored = [$option => (object) [
            'license_key' => 'current-key',
            'license_status' => 'valid',
            'license_expiration' => '2027-12-16',
            'other_setting' => 'keep',
        ]];
        foreach ($legacyOptions as [$keyOption, $statusOption]) {
            $this->stored[$keyOption] = 'stale-key';
            $this->stored[$statusOption] = 'valid';
            $this->stored[$keyOption . '_expiration'] = '2027-12-16';
        }

        $this->service($slug, $id)->removeLicense($id);
        $this->assertSame(['other_setting' => 'keep'], (array) $this->stored[$option]);
        foreach ($legacyOptions as [$keyOption, $statusOption]) {
            $this->assertArrayNotHasKey($keyOption, $this->stored);
            $this->assertArrayNotHasKey($statusOption, $this->stored);
            $this->assertArrayNotHasKey($keyOption . '_expiration', $this->stored);
        }
        $nextRequest = $this->service($slug, $id);
        $this->assertNull($nextRequest->getLicenseKey($id));
        $this->assertFalse($nextRequest->getLicenseStatus($id));
        $this->assertNull($nextRequest->getLicenseExpirationDate($id));
    }

    public static function groupedPlugins(): array
    {
        return [
            'cart' => ['cart', 406422, '_ppcart_pro_license', [
                ['_ppcart_pro_license_key', '_ppcart_pro_license_status'],
                ['_sc_pro_license_key', '_sc_pro_license_status'],
            ], false],
            'tag-groups' => ['tag-groups', 408655, 'tag_groups_license', [
                ['tag_groups_license_key', 'tag_groups_license_status'],
            ], true],
            'taxonomies' => ['taxonomies', 408189, 'taxopress_license', [
                ['taxopress_license_key', 'taxopress_license_status'],
            ], false],
            'blocks' => ['blocks', 98972, 'advgb_pro_license', [
                ['advgb_pro_license_key', 'advgb_pro_license_status'],
            ], false],
            'series' => ['series', 110550, 'ppseries_license', [
                ['ppseries_license_key', 'ppseries_license_status'],
            ], false],
            'shortlinks' => ['shortlinks', 405333, 'publishpress_shortlinks_pro_license', [
                ['publishpress_shortlinks_pro_license_key', 'publishpress_shortlinks_pro_license_status'],
            ], false],
        ];
    }

    /** @dataProvider otherPluginOptions */
    public function testOtherPluginMappingsSupportNativeSavesAndResets(
        string $slug,
        int $id,
        string $option,
        ?string $statusOption
    ): void {
        $fields = ['license_key' => 'native-key', 'license_status' => 'valid', 'other_setting' => 'keep'];
        foreach ([$fields, (object) $fields] as $native) {
            $this->stored = $statusOption === null
                ? [$option => $native]
                : [$option => 'native-key', $statusOption => 'valid'];
            $service = $this->service($slug, $id);
            $this->assertSame('native-key', $service->getLicenseKey($id));
            $this->assertTrue($service->getLicenseStatus($id));
            $service->storeLicenseKey($id, 'hub-key');
            $service->storeLicenseStatus($id, true);
            $service->storeLicenseExpirationDate($id, '2027-12-16');
            $this->assertSame('hub-key', $service->getLicenseKey($id));
            $this->assertTrue($service->getLicenseStatus($id));
            $this->assertSame('2027-12-16', $service->getLicenseExpirationDate($id));
            $service->removeLicense($id);
            $this->assertNull($service->getLicenseKey($id));
            $this->assertFalse($service->getLicenseStatus($id));
            $this->assertNull($service->getLicenseExpirationDate($id));

            if ($statusOption === null) {
                $this->assertSame(['other_setting' => 'keep'], (array) $this->stored[$option]);
                $this->stored[$option] = (object) ['license_key' => '', 'license_status' => 'invalid'];
                $this->assertNull($service->getLicenseKey($id));
                $this->assertFalse($service->getLicenseStatus($id));
                $service->storeLicenseKey($id, 'reactivated-key');
                $service->storeLicenseStatus($id, true);
                $this->assertSame('reactivated-key', $service->getLicenseKey($id));
                $this->assertTrue($service->getLicenseStatus($id));
            }
        }
    }

    public static function otherPluginOptions(): array
    {
        return [
            ['future', 129032, 'ppfuturepro_license_key', 'ppfuturepro_license_status'],
            ['checklists', 6465, 'publishpress_checklists_settings_options', null],
            ['permissions', 34506, 'presspermit_edd_key', null],
            ['authors', 7203, 'multiple_authors_multiple_authors_options', null],
            ['capabilities', 44811, 'cme_edd_key', null],
            ['planner', 49742, 'publishpress_prosettings_options', null],
            ['revisions', 40280, 'rvy_edd_key', null],
            ['statuses', 336700, 'publishpress_statuses_edd_key', null],
        ];
    }

    private function service(string $slug, int $id): PerPluginLicensePersistenceService
    {
        $options = $this->createMock(WPOptionsAdapterInterface::class);
        $options->method('getOption')->willReturnCallback(function ($name, $default = false) {
            $value = $this->stored[$name] ?? $default;
            return is_object($value) ? clone $value : $value;
        });
        $options->method('updateOption')->willReturnCallback(function ($name, $value): bool {
            $this->stored[$name] = $value;
            return true;
        });
        $options->method('deleteOption')->willReturnCallback(function ($name): bool {
            unset($this->stored[$name]);
            return true;
        });
        $family = $this->createMock(PluginFamilyInterface::class);
        $family->method('getSlug')->willReturn($slug);
        $repository = $this->createMock(PluginFamilyRepositoryInterface::class);
        $repository->method('findFamilyByDownloadId')->with($id)->willReturn($family);

        return new PerPluginLicensePersistenceService($options, $repository);
    }
}
