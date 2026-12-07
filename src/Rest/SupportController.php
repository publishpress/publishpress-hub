<?php

declare(strict_types=1);

namespace PublishPress\Hub\Rest;

use PublishPress\Hub\Application\Contract\BootableInterface;
use PublishPress\Hub\Application\Service\Access\HubAccessService;
use PublishPress\Hub\Application\Service\Support\SupportTicketService;
use PublishPress\Hub\Application\Traits\BootableTrait;
use PublishPress\Hub\Infrastructure\RestApi\Contract\RestApiServiceInterface;
use PublishPress\Hub\Infrastructure\RestApi\Entity\RestRoute;
use WP_REST_Request;
use WP_REST_Server;

\defined('ABSPATH') || exit;

final class SupportController implements BootableInterface
{
    use BootableTrait;

    private string $namespace;
    private RestApiServiceInterface $restApi;
    private SupportTicketService $tickets;

    public function __construct(string $namespace, RestApiServiceInterface $restApi, SupportTicketService $tickets)
    {
        $this->namespace = $namespace;
        $this->restApi = $restApi;
        $this->tickets = $tickets;
    }

    protected function onLoad(): void
    {
        add_action('admin_post_publishpress_hub_support_attachment', [$this, 'downloadAttachment']);
        add_action(SupportTicketService::REFRESH_UNREAD_HOOK, [$this->tickets, 'refreshUnreadCounts']);
        $this->addRoute('/support/connection-test', WP_REST_Server::CREATABLE, 'testConnection', [
            'family' => ['type' => 'string', 'sanitize_callback' => 'sanitize_key'],
        ]);
        $this->addRoute('/support/tickets', WP_REST_Server::READABLE, 'listThreads', [
            'page' => ['type' => 'integer', 'minimum' => 1, 'maximum' => 1000000, 'default' => 1],
        ]);
        $this->addRoute('/support/tickets', WP_REST_Server::CREATABLE, 'openThread', [
            'family' => [
                'required' => true,
                'type' => 'string',
                'sanitize_callback' => 'sanitize_key',
            ],
            'subject' => [
                'required' => true,
                'type' => 'string',
                'sanitize_callback' => 'sanitize_text_field',
            ],
            'message' => ['required' => true, 'type' => 'string'],
            'format' => ['type' => 'string', 'enum' => ['text', 'html']],
            'request_id' => ['type' => 'string', 'pattern' => '^[0-9]{10}-[a-fA-F0-9-]{36}$'],
        ]);
        $this->addRoute('/support/tickets/(?P<id>[1-9][0-9]*)', WP_REST_Server::READABLE, 'getThread');
        $this->addRoute('/support/tickets/(?P<id>[1-9][0-9]*)/reply', WP_REST_Server::CREATABLE, 'reply', [
            'message' => ['required' => true, 'type' => 'string'],
            'format' => ['type' => 'string', 'enum' => ['text', 'html']],
            'request_id' => ['type' => 'string', 'pattern' => '^[0-9]{10}-[a-fA-F0-9-]{36}$'],
        ]);
    }

    protected function onInit(): void
    {
    }

    public function checkPermissions(): bool
    {
        return current_user_can(HubAccessService::CAPABILITY);
    }

    public function testConnection(WP_REST_Request $request): array
    {
        return $this->tickets->testConnection((string) $request->get_param('family'));
    }

    public function listThreads(WP_REST_Request $request)
    {
        return $this->tickets->listThreads((int) $request['page']);
    }

    public function openThread(WP_REST_Request $request)
    {
        $files = $request->get_file_params();

        return $this->tickets->openThread(
            $request['family'],
            $request['subject'],
            $request['message'],
            is_array($files['attachments'] ?? null) ? $files['attachments'] : [],
            $request->get_param('format') === 'html',
            (string) $request->get_param('request_id')
        );
    }

    public function getThread(WP_REST_Request $request)
    {
        return $this->tickets->getThread(
            (int) $request->get_url_params()['id'],
            $request->get_param('summary') === '1'
        );
    }

    public function reply(WP_REST_Request $request)
    {
        $files = $request->get_file_params();

        return $this->tickets->reply(
            (int) $request->get_url_params()['id'],
            $request['message'],
            $request->get_param('format') === 'html',
            is_array($files['attachments'] ?? null) ? $files['attachments'] : [],
            (string) $request->get_param('request_id')
        );
    }

    public function downloadAttachment(): void
    {
        $ticketId = filter_input(INPUT_GET, 'ticket', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        $attachmentId = filter_input(INPUT_GET, 'attachment', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        if (!$this->checkPermissions() || !$ticketId || !$attachmentId) {
            wp_die(esc_html__('Attachment unavailable.', 'publishpress-hub'), '', ['response' => 403]);
        }

        check_admin_referer('publishpress_hub_support_attachment_' . $ticketId . '_' . $attachmentId);
        $result = $this->tickets->getAttachment($ticketId, $attachmentId);
        $contents = !is_wp_error($result) && is_string($result['data'] ?? null) ? base64_decode($result['data'], true) : false;
        if ($contents === false || $contents === '' || strlen($contents) > 5 * MB_IN_BYTES) {
            wp_die(esc_html__('Attachment unavailable.', 'publishpress-hub'), '', ['response' => 404]);
        }

        $fileName = sanitize_file_name((string) ($result['fileName'] ?? '')) ?: 'attachment';
        nocache_headers();
        header('Content-Type: application/octet-stream');
        header('X-Content-Type-Options: nosniff');
        header("Content-Disposition: attachment; filename*=UTF-8''" . rawurlencode($fileName));
        // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Validated binary download with attachment and nosniff headers.
        echo $contents;
        exit;
    }

    private function addRoute(string $route, string $methods, string $callback, array $args = []): void
    {
        $this->restApi->addRoute(new RestRoute(
            $this->namespace,
            $route,
            $methods,
            [$this, $callback],
            [$this, 'checkPermissions'],
            $args
        ));
    }
}
