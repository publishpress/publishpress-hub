<?php

/**
 * Usage admin page controller.
 *
 * @author PublishPress
 * @copyright Copyright (c) 2026, PublishPress
 * @license GPL v2 or later
 * @since 1.2.0
 */

declare(strict_types=1);

namespace PublishPress\Hub\Admin\Page;

use PublishPress\Hub\Application\Contract\BootableInterface;
use PublishPress\Hub\Application\Service\Access\HubAccessService;
use PublishPress\Hub\Application\Service\Usage\UsageService;
use PublishPress\Hub\Application\Traits\BootableTrait;
use PublishPress\Hub\Infrastructure\AdminMenu\Contract\AdminMenuServiceInterface;
use PublishPress\Hub\Infrastructure\Asset\Contract\AssetServiceInterface;
use PublishPress\Hub\Infrastructure\Hooks\AbstractHooks;
use PublishPress\Hub\Infrastructure\View\Contract\ViewServiceInterface;

\defined('ABSPATH') || exit;

class UsagePageController implements BootableInterface
{
    use BootableTrait;

    public const REFRESH_ACTION = 'publishpress_hub_refresh_usage';

    private const SLUG = 'publishpress-hub-usage';

    private ViewServiceInterface $viewService;
    private AdminMenuServiceInterface $adminMenuService;
    private AssetServiceInterface $assetService;
    private UsageService $usage;

    /**
     * @since 1.2.0
     */
    public function __construct(
        ViewServiceInterface $viewService,
        AdminMenuServiceInterface $adminMenuService,
        AssetServiceInterface $assetService,
        UsageService $usage
    ) {
        $this->viewService = $viewService;
        $this->adminMenuService = $adminMenuService;
        $this->assetService = $assetService;
        $this->usage = $usage;
    }

    /**
     * @since 1.2.0
     */
    protected function onLoad(): void
    {
        add_action(AbstractHooks::ACTION_ADMIN_ENQUEUE_SCRIPTS, [$this, 'enqueueAssets']);
        add_action('admin_post_' . self::REFRESH_ACTION, [$this, 'refresh']);
        add_action('update_option_' . UsageService::OPTION, [$this, 'clearCacheWhenDisabled'], 10, 2);
        add_action('add_option_' . UsageService::OPTION, [$this, 'clearCacheWhenDisabled'], 10, 2);
    }

    /**
     * @since 1.2.0
     */
    protected function onInit(): void
    {
        if (! $this->usage->isEnabled()) {
            return;
        }

        $this->adminMenuService->addSubmenuPage([
            'parent_slug' => 'publishpress-hub',
            'page_title' => __('Usage', 'publishpress-hub'),
            'menu_title' => __('Usage', 'publishpress-hub'),
            'capability' => HubAccessService::CAPABILITY,
            'menu_slug' => self::SLUG,
            'callback' => [$this, 'showPage'],
            'position' => null,
        ]);
    }

    /**
     * @since 1.2.0
     */
    public function showPage(): void
    {
        $this->checkAccess();

        $this->viewService->render('Usage/usage-page', [
            'loading_message' => __('Please wait while we load the usage page...', 'publishpress-hub'),
        ]);
    }

    /**
     * @since 1.2.0
     */
    public function refresh(): void
    {
        $this->checkAccess();
        check_admin_referer(self::REFRESH_ACTION);
        $this->usage->clearCache();
        wp_safe_redirect(admin_url('admin.php?page=' . self::SLUG), 303);
        exit;
    }

    /**
     * @since 1.2.0
     */
    public function clearCacheWhenDisabled($previous, $value): void
    {
        if (! $value) {
            $this->usage->clearCache();
        }
    }

    /**
     * @since 1.2.0
     */
    public function enqueueAssets(string $hookSuffix): void
    {
        if ($hookSuffix !== 'publishpress_page_' . self::SLUG) {
            return;
        }

        $this->checkAccess();

        $this->assetService->enqueueStyle('publishpress-hub-admin-page', 'css/admin-page.css', ['wp-components']);
        $this->assetService->enqueueScript(
            'publishpress-hub-settings-page',
            'js/settings-page.js',
            [
                'wp-element',
                'wp-components',
                'wp-data',
                'wp-api-fetch',
                'wp-primitives',
                'publishpress-hub-i18n',
            ]
        );
        $this->assetService->localizeScript('publishpress-hub-settings-page', 'ppHubUsagePageConfig', [
            'logoUrl' => $this->assetService->getPluginAssetUrl('images/publishpress-logo.png'),
            'pluginIconBaseUrl' => trailingslashit($this->assetService->getPluginAssetsBaseUrl()) . 'images/plugin-icons',
            'sections' => $this->usage->getSections(),
            'refreshUrl' => admin_url('admin-post.php'),
            'refreshAction' => self::REFRESH_ACTION,
            'refreshNonce' => wp_create_nonce(self::REFRESH_ACTION),
        ]);
    }

    /**
     * @since 1.2.0
     */
    private function checkAccess(): void
    {
        if (! current_user_can(HubAccessService::CAPABILITY) || ! $this->usage->isEnabled()) {
            wp_die(esc_html__('You do not have access to this page.', 'publishpress-hub'), '', ['response' => 403]);
        }
    }
}
