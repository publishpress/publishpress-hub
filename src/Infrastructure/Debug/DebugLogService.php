<?php

/**
 * Service for managing the debug log file.
 *
 * @package PublishPress\Hub\Infrastructure\Debug
 * @author PublishPress
 * @copyright Copyright (c) 2026, PublishPress
 * @license GPL v2 or later
 * @since 1.0.0
 */

declare(strict_types=1);

namespace PublishPress\Hub\Infrastructure\Debug;

use PublishPress\Hub\Infrastructure\WP\Options\Contract\WPOptionsAdapterInterface;

\defined('ABSPATH') || exit;

class DebugLogService
{
    private const LEGACY_LOG_DIR_NAME = 'publishpress-hub';

    private const LOG_DIR_PREFIX = 'publishpress-hub-logs-';

    private const LOG_FILE_NAME = 'debug.log';

    private const LEGACY_LOG_MIGRATION_OPTION = 'publishpress_hub_legacy_debug_log_migrated';

    private const MAX_LOG_SIZE_BYTES = 2097152; // 2 MB

    private const CONSTANT_LOG_FILE = 'PUBLISHPRESS_HUB_LOG_FILE';

    private WPOptionsAdapterInterface $optionsAdapter;

    /**
     * @param WPOptionsAdapterInterface $optionsAdapter WordPress options adapter.
     * @since 1.0.6
     */
    public function __construct(WPOptionsAdapterInterface $optionsAdapter)
    {
        $this->optionsAdapter = $optionsAdapter;
    }

    /**
     * Returns the absolute path to the debug log file.
     *
     * If the constant PUBLISHPRESS_HUB_LOG_FILE is defined, its value is used.
     * Otherwise defaults to a site-specific directory outside the web root.
     *
     * @return string
     * @since 1.0.0
     */
    public function getLogFilePath(): string
    {
        if (defined(self::CONSTANT_LOG_FILE) && constant(self::CONSTANT_LOG_FILE)) {
            return (string) constant(self::CONSTANT_LOG_FILE);
        }

        return $this->getDefaultLogFilePath();
    }

    /**
     * Migrates away from the legacy public debug log once.
     *
     * Failed deletion is not marked complete, allowing the next request to retry.
     *
     * @return bool True when migration is complete, false when deletion failed.
     * @since 1.0.6
     */
    public function migrateLegacyPublicLog(): bool
    {
        if ((bool) $this->optionsAdapter->getOption(self::LEGACY_LOG_MIGRATION_OPTION, false)) {
            return true;
        }

        $legacyLogFilePath = $this->getLegacyLogFilePath();

        if ($legacyLogFilePath !== $this->getLogFilePath() && file_exists($legacyLogFilePath)) {
            wp_delete_file($legacyLogFilePath);

            if (file_exists($legacyLogFilePath)) {
                return false;
            }
        }

        if ($this->optionsAdapter->updateOption(self::LEGACY_LOG_MIGRATION_OPTION, true, true)) {
            return true;
        }

        return (bool) $this->optionsAdapter->getOption(self::LEGACY_LOG_MIGRATION_OPTION, false);
    }

    /**
     * Writes a log entry to the debug log file.
     *
     * Appends a JSON-encoded entry tagged with the given type. When the file
     * exceeds MAX_LOG_SIZE_BYTES the oldest half of the content is discarded
     * to keep the file manageable.
     *
     * @param string $type  Entry type label (e.g. "REQUEST", "RESPONSE").
     * @param array<string, mixed> $data  Data to log.
     * @param bool $pretty Whether to format the entry across multiple lines.
     * @return void
     * @since 1.0.0
     */
    public function write(string $type, array $data, bool $pretty = true): void
    {
        $logFilePath = $this->getLogFilePath();

        if (!$this->ensureLogDirectoryExists($logFilePath)) {
            return;
        }

        $entry = sprintf(
            "[%s] %s\n",
            $type,
            wp_json_encode($data, ($pretty ? JSON_PRETTY_PRINT : 0) | JSON_UNESCAPED_SLASHES)
        );

        self::appendEntry($logFilePath, $entry);
    }

    public static function appendEntry(string $path, string $entry): void
    {
        $entrySize = strlen($entry);
        if ($entrySize > self::MAX_LOG_SIZE_BYTES) {
            return;
        }

        // Keep truncation and appending under the same lock.
        // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen -- Opening a local stream is required to lock rotation and append together.
        $stream = fopen($path, 'c+b');
        if ($stream === false) {
            return;
        }

        try {
            // phpcs:ignore WordPressVIPMinimum.Functions.RestrictedFunctions.file_ops_flock -- The local log must remain locked during rotation and append.
            if (!flock($stream, LOCK_EX)) {
                return;
            }

            $size = fstat($stream)['size'] ?? 0;
            if ($size + $entrySize > self::MAX_LOG_SIZE_BYTES) {
                $keep = min(intdiv(self::MAX_LOG_SIZE_BYTES, 2), self::MAX_LOG_SIZE_BYTES - $entrySize, $size);
                $tail = self::readTail($stream, $size, $keep);
                // phpcs:ignore WordPressVIPMinimum.Functions.RestrictedFunctions.file_ops_ftruncate -- Truncate the already locked local stream.
                if (!rewind($stream) || !ftruncate($stream, 0)) {
                    return;
                }
                // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fwrite, WordPressVIPMinimum.Functions.RestrictedFunctions.file_ops_fwrite -- Retain the bounded tail while holding the same lock.
                fwrite($stream, $tail);
            }

            fseek($stream, 0, SEEK_END);
            // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fwrite, WordPressVIPMinimum.Functions.RestrictedFunctions.file_ops_fwrite -- Append while holding the same lock.
            fwrite($stream, $entry);
            // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_chmod, WordPressVIPMinimum.Functions.RestrictedFunctions.file_ops_chmod, WordPressVIPMinimum.Functions.RestrictedFunctions.chmod_chmod -- Keep the local debug log private.
            chmod($path, 0600);
        } finally {
            // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- Close the local stream and release its lock.
            fclose($stream);
        }
    }

    /**
     * Reads at most the most recent 2 MB of the debug log file.
     *
     * Returns an empty string when the file does not exist yet.
     *
     * @return string
     * @since 1.0.0
     */
    public function read(): string
    {
        $logFilePath = $this->getLogFilePath();

        if (!is_file($logFilePath)) {
            return '';
        }

        // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen -- The local stream allows a locked, bounded read.
        $stream = fopen($logFilePath, 'rb');
        if ($stream === false) {
            return '';
        }

        try {
            // phpcs:ignore WordPressVIPMinimum.Functions.RestrictedFunctions.file_ops_flock -- Keep the log stable during the bounded read.
            if (!flock($stream, LOCK_SH)) {
                return '';
            }

            $size = fstat($stream)['size'] ?? 0;

            return self::readTail($stream, $size, min($size, self::MAX_LOG_SIZE_BYTES));
        } finally {
            // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose -- Close the local stream and release its lock.
            fclose($stream);
        }
    }

    /**
     * Clears (truncates) the debug log file.
     *
     * @return void
     * @since 1.0.0
     */
    public function clear(): void
    {
        $logFilePath = $this->getLogFilePath();

        if (!file_exists($logFilePath)) {
            return;
        }

        // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_file_put_contents, WordPressVIPMinimum.Functions.RestrictedFunctions.file_ops_file_put_contents
        file_put_contents($logFilePath, '', LOCK_EX);
    }

    /**
     * Returns the default log file path outside the web root.
     *
     * @return string
     * @since 1.0.0
     */
    private function getDefaultLogFilePath(): string
    {
        $siteIdentifier = substr(hash('sha256', rtrim(ABSPATH, '/\\')), 0, 12);
        $logDirectory = self::LOG_DIR_PREFIX . $siteIdentifier;

        return rtrim(sys_get_temp_dir(), '/\\')
            . DIRECTORY_SEPARATOR
            . $logDirectory
            . DIRECTORY_SEPARATOR
            . self::LOG_FILE_NAME;
    }

    /**
     * Returns the legacy public debug log path.
     *
     * @return string
     * @since 1.0.6
     */
    private function getLegacyLogFilePath(): string
    {
        return WP_CONTENT_DIR
            . '/uploads/'
            . self::LEGACY_LOG_DIR_NAME
            . '/'
            . self::LOG_FILE_NAME;
    }

    /**
     * Creates the log file's parent directory when it does not exist yet.
     *
     * @param string $logFilePath Absolute path to the log file.
     * @return bool True when the directory is ready for secure log writes.
     * @since 1.0.0
     */
    private function ensureLogDirectoryExists(string $logFilePath): bool
    {
        $logDir = dirname($logFilePath);

        if (is_dir($logDir)) {
            return true;
        }

        if (!wp_mkdir_p($logDir)) {
            return false;
        }

        // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_chmod, WordPressVIPMinimum.Functions.RestrictedFunctions.file_ops_chmod, WordPressVIPMinimum.Functions.RestrictedFunctions.chmod_chmod
        return chmod($logDir, 0700);
    }

    /** @param resource $stream */
    private static function readTail($stream, int $size, int $length): string
    {
        if ($length === 0 || fseek($stream, $size - $length) !== 0) {
            return '';
        }

        $tail = stream_get_contents($stream, $length);
        if ($tail === false || $size === $length) {
            return $tail === false ? '' : $tail;
        }

        $firstNewline = strpos($tail, "\n");

        return $firstNewline === false ? '' : substr($tail, $firstNewline + 1);
    }
}
