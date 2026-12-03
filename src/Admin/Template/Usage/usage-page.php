<?php

/**
 * Template for mounting the Usage page.
 *
 * @author PublishPress
 * @copyright Copyright (c) 2026, PublishPress
 * @license GPL v2 or later
 * @since 1.2.0
 *
 * @var array{loading_message: string} $context Template context.
 */

declare(strict_types=1);

defined('ABSPATH') || exit;

?>
<div id="publishpress-hub-usage-page-container">
    <div class="publishpress-hub-admin-page-loading" role="status">
        <p>
            <?php echo esc_html($context['loading_message']); ?>
        </p>
    </div>
</div>
