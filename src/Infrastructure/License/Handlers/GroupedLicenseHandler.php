<?php

/**
 * Shared license-screen storage with compatibility for older plugin releases.
 *
 * @package PublishPress\Hub\Infrastructure\License\Handlers
 */

declare(strict_types=1);

namespace PublishPress\Hub\Infrastructure\License\Handlers;

use PublishPress\Hub\Infrastructure\License\Contract\LicenseOptionHandlerInterface;
use PublishPress\Hub\Infrastructure\WP\Options\Contract\WPOptionsAdapterInterface;

\defined('ABSPATH') || exit;

class GroupedLicenseHandler implements LicenseOptionHandlerInterface
{
    private WPOptionsAdapterInterface $optionsAdapter;
    private string $optionName;

    /** @var array<array{0: string, 1: string}> */
    private array $legacyOptions;

    private bool $storeAsObject;

    /** @param array<array{0: string, 1: string}> $legacyOptions Newest legacy format first. */
    public function __construct(
        WPOptionsAdapterInterface $optionsAdapter,
        string $optionName,
        array $legacyOptions,
        bool $storeAsObject = false
    ) {
        $this->optionsAdapter = $optionsAdapter;
        $this->optionName = $optionName;
        $this->legacyOptions = $legacyOptions;
        $this->storeAsObject = $storeAsObject;
    }

    public function storeLicenseKey(int $downloadId, string $licenseKey): void
    {
        $fields = $this->getFields();
        $fields['license_key'] = $licenseKey;
        $fields['license_status'] = 'invalid';
        $this->storeFields($fields);
    }

    public function storeLicenseStatus(int $downloadId, bool $isLicenseValid): void
    {
        $fields = $this->getFields();
        $fields['license_status'] = $isLicenseValid ? 'valid' : 'invalid';
        $this->storeFields($fields);
    }

    public function getLicenseKey(int $downloadId): ?string
    {
        $key = $this->getFields()['license_key'] ?? null;

        return is_string($key) && $key !== '' ? $key : null;
    }

    public function getLicenseStatus(int $downloadId): bool
    {
        return ($this->getFields()['license_status'] ?? null) === 'valid';
    }

    public function storeLicenseExpirationDate(int $downloadId, ?string $expirationDate): void
    {
        $fields = $this->getFields();
        $fields['license_expiration'] = $expirationDate;
        $this->storeFields($fields);
    }

    public function getLicenseExpirationDate(int $downloadId): ?string
    {
        $expiration = $this->getFields()['license_expiration'] ?? null;

        return is_string($expiration) ? $expiration : null;
    }

    public function remove(int $downloadId): void
    {
        $fields = $this->getFields();
        unset($fields['license_key'], $fields['license_status'], $fields['license_expiration']);

        // Keep an empty grouped option authoritative so migration cannot restore a stale key.
        $this->optionsAdapter->updateOption(
            $this->optionName,
            $this->storeAsObject ? (object) $fields : $fields
        );

        foreach ($this->legacyOptions as [$keyOption, $statusOption]) {
            $this->optionsAdapter->deleteOption($keyOption);
            $this->optionsAdapter->deleteOption($statusOption);
            $this->optionsAdapter->deleteOption($keyOption . '_expiration');
        }
    }

    /** @return array<string, mixed> */
    private function getFields(): array
    {
        $grouped = $this->optionsAdapter->getOption($this->optionName, null);

        // A reset/invalid grouped license must never fall back to a valid legacy license.
        if ($grouped !== null) {
            return is_array($grouped) || is_object($grouped) ? (array) $grouped : [];
        }

        foreach ($this->legacyOptions as [$keyOption, $statusOption]) {
            $key = $this->optionsAdapter->getOption($keyOption, null);
            $status = $this->optionsAdapter->getOption($statusOption, null);

            if ($key !== null || $status !== null) {
                return [
                    'license_key' => $key,
                    'license_status' => $status,
                    'license_expiration' => $this->optionsAdapter->getOption($keyOption . '_expiration', null),
                ];
            }
        }

        return [];
    }

    /** @param array<string, mixed> $fields */
    private function storeFields(array $fields): void
    {
        $this->optionsAdapter->updateOption(
            $this->optionName,
            $this->storeAsObject ? (object) $fields : $fields
        );

        // Older installed releases still consume separate options; current releases use the group.
        foreach ($this->legacyOptions as [$keyOption, $statusOption]) {
            $this->optionsAdapter->updateOption($keyOption, $fields['license_key'] ?? '');
            $this->optionsAdapter->updateOption($statusOption, $fields['license_status'] ?? 'invalid');

            if (array_key_exists('license_expiration', $fields)) {
                $this->optionsAdapter->updateOption($keyOption . '_expiration', $fields['license_expiration']);
            }
        }
    }
}
