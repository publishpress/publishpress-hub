<?php

declare(strict_types=1);

namespace PublishPress\Hub\Application\Service\Support;

use PublishPress\Hub\Application\Service\License\Contract\LicenseManagementServiceInterface;
use PublishPress\Hub\Application\Service\PluginStatus\PluginStatusService;
use PublishPress\Hub\Domain\Plugin\Contract\PluginFamilyRepositoryInterface;
use PublishPress\Hub\Domain\Plugin\Exception\LicenseException;
use PublishPress\Hub\Infrastructure\Support\SupportProxyClient;
use WP_Error;

\defined('ABSPATH') || exit;

final class SupportTicketService
{
    public const REFRESH_UNREAD_HOOK = 'publishpress_hub_refresh_unread_support';
    private const UNREAD_REFRESH_INTERVAL = 300;
    private const UNREAD_REQUEST_TIMEOUT = 3;
    private const UNREAD_SCAN_LOCK_SECONDS = 120;

    private LicenseManagementServiceInterface $licenses;
    private PluginFamilyRepositoryInterface $families;
    private SupportProxyClient $proxy;
    private PluginStatusService $pluginStatus;
    private ?int $menuUnreadCount = null;

    public function __construct(
        LicenseManagementServiceInterface $licenses,
        PluginFamilyRepositoryInterface $families,
        SupportProxyClient $proxy,
        PluginStatusService $pluginStatus
    ) {
        $this->licenses = $licenses;
        $this->families = $families;
        $this->proxy = $proxy;
        $this->pluginStatus = $pluginStatus;
    }

    private function getThreadIds(): array
    {
        global $wpdb;

        $prefix = $this->ticketOptionPrefix();
        // Each ticket has its own option so simultaneous submissions preserve both references.
        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Options API cannot enumerate by prefix.
        $options = $wpdb->get_col($wpdb->prepare(
            "SELECT option_name FROM $wpdb->options WHERE option_name LIKE %s ORDER BY option_id DESC",
            $wpdb->esc_like($prefix) . '%'
        ));

        $ids = [];
        foreach ((array) $options as $name) {
            $suffix = substr($name, strlen($prefix));
            $id = filter_var($suffix, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
            if ($id !== false && (string) $id === $suffix) {
                $ids[] = $id;
            }
        }

        return $ids;
    }

    public function listThreads(int $page = 1): array
    {
        $ids = $this->getThreadIds();
        $families = [];
        $pluginNames = [];
        foreach ($this->pluginStatus->getAllPluginFamiliesWithUpdatedStatus() as $family) {
            $slug = $family->getSlug();
            $name = $family->getName();
            $pluginNames[$slug] = $name;

            if ($family->getFreePlugin()->isInstalled() || $family->getProPlugin()->isInstalled()) {
                $families[] = ['slug' => $slug, 'name' => $name];
            }
        }

        [$licensed, $summaries, $nextPage] = $this->fetchTicketSummaries($ids, $page);
        $activity = [];
        foreach ($ids as $id) {
            $snapshot = get_transient($this->ticketOptionPrefix() . 'unread_' . $id);
            $activity[$id] = (int) ($snapshot['activity'] ?? 0);
        }
        usort($ids, static function (int $first, int $second) use ($activity): int {
            return ($activity[$second] <=> $activity[$first]) ?: ($second <=> $first);
        });

        return [
            'ids' => $ids,
            'activity' => $activity,
            'unread' => $this->getUnreadCounts($ids),
            'families' => $families,
            'pluginNames' => (object) $pluginNames,
            'licensed' => $licensed,
            'tickets' => (object) $summaries,
            'nextPage' => $nextPage,
            'summariesIncomplete' => $licensed && $nextPage === null && count($summaries) < count($ids),
        ];
    }

    private function fetchTicketSummaries(array $ids, int $page): array
    {
        $remaining = array_fill_keys($ids, true);
        $summaries = [];
        $licensed = false;
        $nextPage = null;

        foreach ($this->validLicenses() as $item => $key) {
            $licensed = true;
            foreach (array_chunk(array_keys($remaining), 1000) as $batch) {
                $result = $this->proxy->request('/tickets/summaries', $key, [
                    'site' => $this->siteUrl(),
                    'installation' => $this->getInstallationCredential(),
                    'item_id' => $item,
                    'ids' => $batch,
                    'page' => $page,
                ]);
                if (is_wp_error($result)) {
                    break;
                }
                if (is_int($result['nextPage'] ?? null) && $result['nextPage'] > $page) {
                    $nextPage = $nextPage === null ? $result['nextPage'] : min($nextPage, $result['nextPage']);
                }

                foreach ($result['tickets'] ?? [] as $ticket) {
                    $id = (int) ($ticket['id'] ?? 0);
                    if (!isset($remaining[$id])) {
                        continue;
                    }

                    $ticket = array_intersect_key($ticket, array_flip([
                        'id', 'number', 'subject', 'status', 'statusLabel', 'updatedAt', 'createdAt', 'replies',
                    ]));
                    if (is_array($ticket['replies'] ?? null)) {
                        $replyTimes = $ticket['replies'];
                        unset($ticket['replies']);
                        $ticket = $this->recordTicketActivity($ticket, $id, $replyTimes, false);
                    } else {
                        $ticket['unread'] = $this->getUnreadCount($id);
                    }
                    $summaries[$id] = $ticket;
                    unset($remaining[$id]);
                }
            }

            if (!$remaining) {
                break;
            }
        }

        return [$licensed, $summaries, $nextPage];
    }

    public function openThread(
        string $familySlug,
        string $subject,
        string $message,
        array $uploads = [],
        bool $richText = false,
        string $requestId = ''
    ) {
        $message = $richText ? $this->sanitizeTicketMarkup($message) : sanitize_textarea_field($message);
        $plainMessage = trim(str_replace("\xc2\xa0", ' ', html_entity_decode(wp_strip_all_tags($message), ENT_QUOTES | ENT_HTML5, 'UTF-8')));
        $family = $this->pluginStatus->getPluginFamilyWithUpdatedStatus($familySlug);
        if ($family === null || $subject === '' || strlen($subject) > 255 || $plainMessage === '' || strlen($plainMessage) > 10000 || strlen($message) > 30000) {
            return new WP_Error(
                'invalid_support_ticket',
                __('Complete the ticket details and try again.', 'publishpress-hub'),
                ['status' => 400]
            );
        }

        $versions = [];
        foreach ([$family->getFreePlugin(), $family->getProPlugin()] as $plugin) {
            if ($plugin->isInstalled()) {
                $versions[$plugin->getSlug()] = $plugin->getVersion();
            }
        }

        if (!$versions) {
            return new WP_Error(
                'support_plugin_not_installed',
                __('Select a PublishPress plugin installed on this site.', 'publishpress-hub'),
                ['status' => 400]
            );
        }

        $attachments = $this->readAttachments($uploads);
        if (is_wp_error($attachments)) {
            return $attachments;
        }

        $result = $this->request('/tickets', [
            'request_id' => $requestId ?: time() . '-' . wp_generate_uuid4(),
            'family' => $familySlug,
            'subject' => $subject,
            'message' => $message,
            'format' => $richText ? 'html' : 'text',
            'versions' => $versions,
            'admin_email' => get_option('admin_email'),
        ], $attachments);

        if (is_wp_error($result)) {
            return $result;
        }

        $id = (int) ($result['id'] ?? 0);
        if ($id < 1) {
            return new WP_Error(
                'support_ticket_missing_id',
                __('The support service did not return a ticket ID.', 'publishpress-hub'),
                ['status' => 502]
            );
        }

        $this->rememberThread($id, 0);

        return ['id' => $id];
    }

    public function getThread(int $id, bool $summaryOnly = false)
    {
        if (!$this->hasThread($id)) {
            return $this->threadNotFound();
        }

        $result = $this->request(
            '/tickets/' . $id,
            [],
            [],
            $summaryOnly ? self::UNREAD_REQUEST_TIMEOUT : null
        );
        if (is_wp_error($result)) {
            return $result;
        }

        $replyTimes = array_filter($result['threads'] ?? [], static function (array $thread): bool {
            return ($thread['type'] ?? '') === 'message';
        });
        $result = $this->recordTicketActivity($result, $id, $replyTimes, !$summaryOnly);

        if ($summaryOnly) {
            return array_intersect_key($result, array_flip(['id', 'number', 'subject', 'status', 'statusLabel', 'updatedAt', 'unread', 'awaitingFirstReply']));
        }

        foreach ($result['threads'] ?? [] as $index => $thread) {
            foreach ($thread['attachments'] ?? [] as $attachmentIndex => $attachment) {
                $attachmentId = (int) ($attachment['id'] ?? 0);
                $url = '';
                if ($attachmentId > 0) {
                    $url = add_query_arg([
                        'action' => 'publishpress_hub_support_attachment',
                        'ticket' => $id,
                        'attachment' => $attachmentId,
                        '_wpnonce' => wp_create_nonce('publishpress_hub_support_attachment_' . $id . '_' . $attachmentId),
                    ], admin_url('admin-post.php'));
                }
                $result['threads'][$index]['attachments'][$attachmentIndex]['fileUrl'] = $url;
            }
            if (isset($thread['formattedBody']) && is_string($thread['formattedBody'])) {
                $result['threads'][$index]['formattedBody'] = $this->sanitizeTicketMarkup($thread['formattedBody']);
            }
        }

        return $result;
    }

    private function recordTicketActivity(array $result, int $id, array $replyTimes, bool $markRead): array
    {
        $reference = get_option($this->ticketOptionPrefix() . $id, []);
        $lastSeen = [(int) ($reference['lastSeen'] ?? 0), (int) ($reference['lastSeenId'] ?? 0)];
        $replies = [];
        foreach ($replyTimes as $reply) {
            $time = strtotime($reply['createdAt'] ?? '');
            if ($time) {
                $replies[] = [$time, (int) ($reply['id'] ?? 0)];
            }
        }

        if ($markRead && $replies) {
            $lastSeen = max($lastSeen, max($replies));
            $this->rememberThread($id, $lastSeen[0], $lastSeen[1]);
        }

        $unread = count(array_filter($replies, static function (array $reply) use ($lastSeen): bool {
            return $reply > $lastSeen;
        }));
        $activity = strtotime($result['updatedAt'] ?? '');
        if (!$activity) {
            $messageTimes = array_column($result['threads'] ?? [], 'createdAt');
            $activity = max([0, strtotime($result['createdAt'] ?? ''), ...array_column($replies, 0), ...array_map('strtotime', $messageTimes)]);
            if ($activity > 0) {
                $result['updatedAt'] = gmdate(DATE_ATOM, $activity);
            }
        }
        set_transient($this->ticketOptionPrefix() . 'unread_' . $id, [
            'lastSeen' => $lastSeen[0],
            'lastSeenId' => $lastSeen[1],
            'count' => $unread,
            'activity' => (int) $activity,
        ], DAY_IN_SECONDS);

        $result['unread'] = $this->getUnreadCount($id);
        $result['awaitingFirstReply'] = ($result['status'] ?? '') === 'active' && !$replies;
        return $result;
    }

    private function sanitizeTicketMarkup(string $message): string
    {
        return wp_kses($message, [
            'p' => [], 'br' => [], 'strong' => [], 'b' => [],
            'em' => [], 'i' => [], 'ul' => [], 'ol' => [], 'li' => [],
            'blockquote' => [], 'code' => [], 'pre' => [],
            'a' => ['href' => true],
        ], ['https', 'http', 'mailto']);
    }

    public function reply(
        int $id,
        string $message,
        bool $richText = false,
        array $uploads = [],
        string $requestId = ''
    ) {
        if (!$this->hasThread($id)) {
            return $this->threadNotFound();
        }

        $message = $richText ? $this->sanitizeTicketMarkup($message) : sanitize_textarea_field($message);
        $attachments = $this->readAttachments($uploads);
        if (is_wp_error($attachments)) {
            return $attachments;
        }

        $result = $this->request('/tickets/' . $id . '/reply', [
            'request_id' => $requestId ?: time() . '-' . wp_generate_uuid4(),
            'message' => $message,
            'format' => $richText ? 'html' : 'text',
        ], $attachments);

        if (!is_wp_error($result) && is_string($result['reply']['formattedBody'] ?? null)) {
            $result['reply']['formattedBody'] = $this->sanitizeTicketMarkup($result['reply']['formattedBody']);
        }

        return $result;
    }

    private function readAttachments(array $uploads)
    {
        if (!$uploads) {
            return [];
        }

        $names = $uploads['name'] ?? null;
        $attachments = [];
        $allowedMimes = [
            'jpg|jpeg' => 'image/jpeg',
            'png' => 'image/png',
            'gif' => 'image/gif',
            'webp' => 'image/webp',
            'pdf' => 'application/pdf',
            'txt' => 'text/plain',
        ];
        $error = new WP_Error(
            'invalid_support_attachment',
            __('Choose up to five PNG, JPEG, GIF, WebP, PDF, or TXT files, up to 2 MB each.', 'publishpress-hub'),
            ['status' => 400]
        );
        if (!is_array($names) || count($names) > 5) {
            return $error;
        }

        foreach ($names as $index => $originalName) {
            $status = $uploads['error'][$index] ?? null;
            if ($status === UPLOAD_ERR_NO_FILE) {
                continue;
            }

            $path = $uploads['tmp_name'][$index] ?? null;
            if ($status !== UPLOAD_ERR_OK || !is_string($path) || !is_uploaded_file($path) || !is_string($originalName)) {
                return $error;
            }

            $size = filesize($path);
            $name = sanitize_file_name($originalName);
            $type = wp_check_filetype_and_ext($path, $name, $allowedMimes);
            if (!$size || $size > 2 * MB_IN_BYTES || empty($type['ext']) || empty($type['type'])) {
                return $error;
            }

            // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents, WordPressVIPMinimum.Performance.FetchingRemoteData.FileGetContentsUnknown -- Reads a verified local PHP upload.
            $contents = file_get_contents($path);
            if ($contents === false) {
                return $error;
            }
            $attachments[] = ['name' => $name, 'contents' => $contents];
        }

        return $attachments;
    }

    private function request(string $path, array $body = [], array $attachments = [], ?int $timeout = null)
    {
        $result = new WP_Error(
            'support_license_required',
            __('A valid PublishPress license is required for support tickets.', 'publishpress-hub'),
            ['status' => 403]
        );

        foreach ($this->validLicenses() as $item => $key) {
            $result = $this->proxy->request($path, $key, $body + [
                'site' => $this->siteUrl(),
                'installation' => $this->getInstallationCredential(),
                'item_id' => $item,
            ], $attachments, $timeout);

            // A site may have licenses owned by different EDD customers.
            // A rejected credential or ownership check occurs before a FreeScout write.
            if (!is_wp_error($result) || !in_array($result->get_error_data()['status'] ?? 0, [403, 404], true)) {
                break;
            }
        }

        return $result;
    }

    public function getAttachment(int $ticketId, int $attachmentId)
    {
        if (!$this->hasThread($ticketId) || $attachmentId < 1) {
            return $this->threadNotFound();
        }

        return $this->request('/tickets/' . $ticketId . '/attachments/' . $attachmentId);
    }

    private function getInstallationCredential(): string
    {
        $option = 'publishpress_hub_support_installation_credential';
        $credential = get_option($option);
        if (!is_string($credential) || $credential === '') {
            global $wpdb;

            // A concurrent first request must use the credential that won the insert.
            $wpdb->query($wpdb->prepare(
                "INSERT IGNORE INTO {$wpdb->options} (option_name, option_value, autoload) VALUES (%s, %s, 'no')",
                $option,
                bin2hex(random_bytes(32))
            ));
            wp_cache_delete('notoptions', 'options');
            $credential = get_option($option);
        }

        return is_string($credential) ? $credential : '';
    }

    public function testConnection(string $familySlug): array
    {
        $family = $familySlug === '' ? null : $this->families->findFamilyBySlug($familySlug);
        $families = $family === null ? $this->families->getAllFamilies() : [$family];

        foreach ($families as $candidate) {
            $item = $candidate->getProPlugin()->getDownloadId();
            $key = $this->licenses->getStoredLicenseKey($item);
            if ($key === null || $key === '') {
                continue;
            }

            try {
                $edd = $this->licenses->isLicenseActive($key, $item, true) ? 'active' : 'inactive';
            } catch (\Exception $exception) {
                $edd = 'check_failed';
            }

            $site = $this->siteUrl();
            $installation = $this->getInstallationCredential();
            $result = $this->proxy->request('/connection-test', $key, [
                'site' => $site,
                'installation' => $installation,
                'item_id' => $item,
            ], [], 12);
            $error = is_wp_error($result) ? $result->get_error_data() : [];

            return [
                'site' => $site,
                'item_id' => $item,
                'edd' => $edd,
                'support' => !is_wp_error($result) && ($result['authorized'] ?? false) === true
                    ? 'authorized'
                    : ($error['stage'] ?? 'probe_failed'),
                'http_status' => (int) ($error['status'] ?? 200),
            ];
        }

        return ['edd' => 'no_stored_license', 'support' => 'not_tested'];
    }

    private function validLicenses(): \Generator
    {
        foreach ($this->families->getAllFamilies() as $family) {
            $item = $family->getProPlugin()->getDownloadId();
            $key = $this->licenses->getStoredLicenseKey($item);

            if ($key === null || $key === '') {
                continue;
            }

            try {
                if ($this->licenses->isLicenseValid($key, $item)) {
                    yield $item => $key;
                }
            } catch (LicenseException $exception) {
                continue;
            }
        }
    }

    private function hasThread(int $id): bool
    {
        return $id > 0 && get_option($this->ticketOptionPrefix() . $id, false) !== false;
    }

    private function rememberThread(int $id, int $lastSeen, int $lastSeenId = 0): void
    {
        update_option($this->ticketOptionPrefix() . $id, [
            'id' => $id,
            'site' => $this->siteUrl(),
            'lastSeen' => $lastSeen,
            'lastSeenId' => $lastSeenId,
        ], false);
    }

    public function getMenuUnreadCount(): int
    {
        if ($this->menuUnreadCount !== null) {
            return $this->menuUnreadCount;
        }

        $ids = $this->getThreadIds();
        if ($ids && !wp_next_scheduled(self::REFRESH_UNREAD_HOOK)) {
            $delay = get_transient($this->ticketOptionPrefix() . 'unread_scan') === 'completed'
                ? self::UNREAD_REFRESH_INTERVAL
                : 0;
            wp_schedule_single_event(time() + $delay, self::REFRESH_UNREAD_HOOK);
        }

        $this->menuUnreadCount = array_sum($this->getUnreadCounts($ids));

        return $this->menuUnreadCount;
    }

    public function refreshUnreadCounts(): void
    {
        global $wpdb;

        $prefix = $this->ticketOptionPrefix();
        $lockOption = $prefix . 'unread_lock';
        $lockExpires = time() + self::UNREAD_SCAN_LOCK_SECONDS;
        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.NoCaching -- Lock operations must use current database state.
        $wpdb->query($wpdb->prepare(
            "DELETE FROM {$wpdb->options} WHERE option_name = %s AND CAST(option_value AS UNSIGNED) < %d",
            $lockOption,
            time()
        ));
        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.NoCaching -- Lock operations must use current database state.
        $acquired = $wpdb->query($wpdb->prepare(
            "INSERT IGNORE INTO {$wpdb->options} (option_name, option_value, autoload) VALUES (%s, %d, 'no')",
            $lockOption,
            $lockExpires
        ));

        if ($acquired !== 1) {
            return;
        }

        try {
            $scanKey = $prefix . 'unread_scan';
            $progress = get_transient($scanKey);
            if ($progress === 'completed') {
                wp_schedule_single_event(time() + self::UNREAD_REFRESH_INTERVAL, self::REFRESH_UNREAD_HOOK);
                return;
            }

            $offset = max(0, (int) $progress);
            $ids = $this->getThreadIds();
            if ($ids === []) {
                delete_transient($scanKey);
                return;
            }

            $deadline = microtime(true) + 8;
            foreach (array_slice($ids, $offset, 10) as $id) {
                if (microtime(true) + self::UNREAD_REQUEST_TIMEOUT > $deadline) {
                    break;
                }

                $this->getThread($id, true);
                ++$offset;
            }

            if ($offset >= count($ids)) {
                set_transient($scanKey, 'completed', self::UNREAD_REFRESH_INTERVAL);
                wp_schedule_single_event(time() + self::UNREAD_REFRESH_INTERVAL, self::REFRESH_UNREAD_HOOK);
                return;
            }

            set_transient($scanKey, $offset, HOUR_IN_SECONDS);
            wp_schedule_single_event(time() + 15, self::REFRESH_UNREAD_HOOK);
        } finally {
            // phpcs:ignore WordPress.DB.DirectDatabaseQuery.NoCaching -- Lock operations must use current database state.
            $wpdb->delete($wpdb->options, ['option_name' => $lockOption, 'option_value' => (string) $lockExpires]);
        }
    }

    private function getUnreadCounts(array $ids): array
    {
        $counts = [];
        foreach ($ids as $id) {
            $counts[$id] = $this->getUnreadCount($id);
        }

        return $counts;
    }

    private function getUnreadCount(int $id): int
    {
        $snapshot = get_transient($this->ticketOptionPrefix() . 'unread_' . $id);
        $reference = get_option($this->ticketOptionPrefix() . $id, []);

        return is_array($snapshot) && $snapshot['lastSeen'] === (int) ($reference['lastSeen'] ?? 0)
            && (int) ($snapshot['lastSeenId'] ?? 0) === (int) ($reference['lastSeenId'] ?? 0)
            ? (int) $snapshot['count']
            : 0;
    }

    private function ticketOptionPrefix(): string
    {
        return 'publishpress_hub_support_ticket_' . md5($this->siteUrl()) . '_';
    }

    private function siteUrl(): string
    {
        return untrailingslashit(home_url());
    }

    private function threadNotFound(): WP_Error
    {
        return new WP_Error(
            'support_ticket_not_found',
            __('The ticket could not be found on this site.', 'publishpress-hub'),
            ['status' => 404]
        );
    }
}
