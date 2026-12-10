<?php

declare(strict_types=1);

namespace PublishPress\Hub\Infrastructure\WP\Plugin {
    final class ResolvePluginUpdateTestState
    {
        public static $transient = null;
    }

    function get_site_transient($name)
    {
        return ResolvePluginUpdateTestState::$transient;
    }

    function set_site_transient($name, $value)
    {
        ResolvePluginUpdateTestState::$transient = $value;
        return true;
    }

    // Mirrors WordPress: one plugin object per transient response entry, with the entry under `update`.
    function get_plugin_updates()
    {
        $transient = ResolvePluginUpdateTestState::$transient;
        $updates = [];

        foreach ((is_object($transient) ? ($transient->response ?? []) : []) as $path => $entry) {
            $updates[$path] = (object) ['Name' => $path, 'update' => $entry];
        }

        return $updates;
    }
}

namespace Tests\Unit\Infrastructure\WP\Plugin {
    use Codeception\Test\Unit;
    use PublishPress\Hub\Infrastructure\WP\Filesystem\WPFileSystemAdapter;
    use PublishPress\Hub\Infrastructure\WP\Plugin\ResolvePluginUpdateTestState as State;
    use PublishPress\Hub\Infrastructure\WP\Plugin\WPPluginLifecycleAdapter;
    use ReflectionMethod;
    use RuntimeException;

    class ResolvePluginUpdateTest extends Unit
    {
        private const PLUGIN = 'publishpress-revisions-pro/revisionary-pro.php';
        private const HUB_PACKAGE = 'https://pkg.publishpress.com/v1/packages/download/revisionary-pro/4.3.7';

        private WPPluginLifecycleAdapter $adapter;

        protected function setUp(): void
        {
            parent::setUp();
            $filesystem = $this->getMockBuilder(WPFileSystemAdapter::class)->disableOriginalConstructor()->getMock();
            $this->adapter = new WPPluginLifecycleAdapter($filesystem, ['pkg.publishpress.com']);
            State::$transient = null;
        }

        private function resolve(?array $updateInfo): object
        {
            $method = new ReflectionMethod($this->adapter, 'resolvePluginUpdate');
            $method->setAccessible(true);
            return $method->invoke($this->adapter, self::PLUGIN, $updateInfo);
        }

        private function hubUpdateInfo(): array
        {
            return ['new_version' => '4.3.7', 'package' => self::HUB_PACKAGE];
        }

        private function setTransientEntry(string $package): void
        {
            State::$transient = (object) ['response' => [
                self::PLUGIN => (object) ['new_version' => '4.3.7', 'package' => $package],
            ]];
        }

        public function testStaleEntryWithEmptyPackageIsReplacedByHubUpdateInfo(): void
        {
            $this->setTransientEntry('');

            $plugin = $this->resolve($this->hubUpdateInfo());

            $this->assertSame(self::HUB_PACKAGE, $plugin->update->package);
        }

        public function testMissingEntryIsReplacedByHubUpdateInfo(): void
        {
            $plugin = $this->resolve($this->hubUpdateInfo());

            $this->assertSame(self::HUB_PACKAGE, $plugin->update->package);
        }

        public function testEntryWithPackageIsKept(): void
        {
            $this->setTransientEntry('https://downloads.wordpress.org/plugin/example.zip');

            $plugin = $this->resolve($this->hubUpdateInfo());

            $this->assertSame('https://downloads.wordpress.org/plugin/example.zip', $plugin->update->package);
        }

        public function testEmptyPackageWithoutHubUpdateInfoIsLeftForTheCallerToReject(): void
        {
            $this->setTransientEntry('');

            $plugin = $this->resolve(null);

            $this->assertSame('', $plugin->update->package);
        }

        public function testMissingEntryWithoutHubUpdateInfoThrows(): void
        {
            $this->expectException(RuntimeException::class);
            $this->expectExceptionMessage('No update available for this plugin');

            $this->resolve(null);
        }
    }
}
