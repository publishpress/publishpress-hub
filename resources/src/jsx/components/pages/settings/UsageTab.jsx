/**
 * Usage settings tab.
 *
 * @author PublishPress
 * @copyright Copyright (c) 2026, PublishPress
 * @license GPL v2 or later
 * @since 1.2.0
 */

import { useState } from '@wordpress/element';
import { CheckboxControl, Notice } from '@wordpress/components';
import apiFetch from '@wordpress/api-fetch';

import { __ } from '@publishpress-hub/i18n';

export const UsageTab = () => {
    const [enabled, setEnabled] = useState(window.ppHubSettingsPageConfig?.usageEnabled ?? true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(false);

    const updateUsage = async (newValue) => {
        setSaving(true);
        setError(false);

        try {
            await apiFetch({
                path: '/publishpress-hub/v1/settings/usage',
                method: 'POST',
                data: { enabled: newValue },
            });

            window.location.reload();
        } catch {
            setEnabled(!newValue);
            setError(true);
            setSaving(false);
        }
    };

    return (
        <div>
            {error && (
                <Notice status="error" onRemove={() => setError(false)}>
                    {__('Failed to save the setting. Please try again.', 'publishpress-hub')}
                </Notice>
            )}
            <CheckboxControl
                label={__('Show the Usage screen', 'publishpress-hub')}
                help={__('PublishPress does not collect this information. These counts stay on this site.', 'publishpress-hub')}
                checked={enabled}
                disabled={saving}
                onChange={async (newValue) => {
                    setEnabled(newValue);
                    await updateUsage(newValue);
                }}
            />
        </div>
    );
};
