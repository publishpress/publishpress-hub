<?php

/**
 * Use case for updating the Usage screen setting.
 *
 * @package PublishPress\Hub\Application\UseCase\Settings
 * @author PublishPress
 * @copyright Copyright (c) 2026, PublishPress
 * @license GPL v2 or later
 * @since 1.2.0
 */

declare(strict_types=1);

namespace PublishPress\Hub\Application\UseCase\Settings;

use PublishPress\Hub\Application\Service\Usage\UsageService;
use PublishPress\Hub\Application\UseCase\Contract\UseCaseInterface;
use PublishPress\Hub\Infrastructure\WP\Options\Contract\WPOptionsAdapterInterface;
use RuntimeException;
use WP_REST_Request;

\defined('ABSPATH') || exit;

class UpdateUsageSettingsUseCase implements UseCaseInterface
{
    private WPOptionsAdapterInterface $optionsAdapter;

    /**
     * @since 1.2.0
     */
    public function __construct(WPOptionsAdapterInterface $optionsAdapter)
    {
        $this->optionsAdapter = $optionsAdapter;
    }

    /**
     * Saves the Usage screen setting and returns its persisted value.
     *
     * @return array{enabled: bool}
     * @since 1.2.0
     */
    public function execute(WP_REST_Request $request): array
    {
        $enabled = (bool) $request->get_param('enabled');
        $this->optionsAdapter->updateOption(UsageService::OPTION, $enabled ? '1' : '0');

        if ((bool) $this->optionsAdapter->getOption(UsageService::OPTION, true) !== $enabled) {
            throw new RuntimeException(__('Failed to save the setting. Please try again.', 'publishpress-hub'));
        }

        return ['enabled' => $enabled];
    }
}
