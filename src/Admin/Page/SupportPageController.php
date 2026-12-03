<?php

declare(strict_types=1);

namespace PublishPress\Hub\Admin\Page;

use PublishPress\Hub\Application\Contract\BootableInterface;
use PublishPress\Hub\Application\Service\Access\HubAccessService;
use PublishPress\Hub\Application\Traits\BootableTrait;
use PublishPress\Hub\Infrastructure\AdminMenu\Contract\AdminMenuServiceInterface;
use PublishPress\Hub\Infrastructure\Asset\Contract\AssetServiceInterface;
use PublishPress\Hub\Infrastructure\Hooks\AbstractHooks;
use PublishPress\Hub\Infrastructure\View\Contract\ViewServiceInterface;

\defined('ABSPATH') || exit;

final class SupportPageController implements BootableInterface
{
    use BootableTrait;

    private const SLUG = 'publishpress-hub-support';

    private ViewServiceInterface $views;
    private AdminMenuServiceInterface $menu;
    private AssetServiceInterface $assets;

    public function __construct(
        ViewServiceInterface $views,
        AdminMenuServiceInterface $menu,
        AssetServiceInterface $assets
    ) {
        $this->views = $views;
        $this->menu = $menu;
        $this->assets = $assets;
    }

    protected function onLoad(): void
    {
        add_action(AbstractHooks::ACTION_ADMIN_ENQUEUE_SCRIPTS, [$this, 'enqueueAssets']);
    }

    protected function onInit(): void
    {
        $this->menu->addSubmenuPage([
            'parent_slug' => 'publishpress-hub',
            'page_title' => __('Support', 'publishpress-hub'),
            'menu_title' => __('Support', 'publishpress-hub'),
            'capability' => HubAccessService::CAPABILITY,
            'menu_slug' => self::SLUG,
            'callback' => [$this, 'showSupportPage'],
            'position' => null,
        ]);
    }

    public function showSupportPage(): void
    {
        $this->views->render('Support/support-page', [
            'loading_message' => __('Loading support tickets...', 'publishpress-hub'),
        ]);
    }

    public function enqueueAssets(string $hookSuffix): void
    {
        if ($hookSuffix !== 'publishpress_page_' . self::SLUG) {
            return;
        }

        $this->assets->enqueueStyle('publishpress-hub-admin-page', 'css/admin-page.css', ['wp-components']);
        $this->assets->enqueueStyle('publishpress-hub-support-page', 'css/support-page-styles.css', ['publishpress-hub-admin-page']);
        wp_enqueue_editor();
        $this->assets->enqueueScript(
            self::SLUG,
            'js/support-page.js',
            ['wp-element', 'wp-components', 'wp-api-fetch', 'publishpress-hub-i18n']
        );
        $this->assets->localizeScript(self::SLUG, 'ppHubSupportPageConfig', [
            'apiNonce' => wp_create_nonce('wp_rest'),
            'logoUrl' => $this->assets->getPluginAssetUrl('images/publishpress-logo.png'),
            'buyUrl' => 'https://publishpress.com/pricing/',
        ]);
    }
}
