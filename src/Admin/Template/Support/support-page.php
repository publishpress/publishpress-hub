<?php

declare(strict_types=1);

defined('ABSPATH') || exit;

?>
<div id="publishpress-hub-support-page-container">
    <div class="pp-hub-support__loading pp-hub-support__loading--initial" role="status">
        <span class="pp-hub-support__loading-label"><?php echo esc_html($context['loading_message']); ?></span>
        <div class="pp-hub-support__skeleton" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
        </div>
    </div>
</div>
