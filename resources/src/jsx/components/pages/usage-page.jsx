/**
 * Usage page.
 *
 * @author PublishPress
 * @copyright Copyright (c) 2026, PublishPress
 * @license GPL v2 or later
 * @since 1.2.0
 */

import { useState } from '@wordpress/element';
import { Button, Card, CardBody, Dashicon } from '@wordpress/components';

import { __ } from '@publishpress-hub/i18n';

import { AdminPageLayout } from '../admin-page';

const UsageMetric = ({ count, text }) => {
    const displayCount = String(count);
    const hasLeadingCount = text.startsWith(`${displayCount} `) || text.startsWith(`${displayCount}\u00a0`);

    return (
        <li className="pp-hub-usage__metric">
            {hasLeadingCount ? (
                <>
                    <strong className="pp-hub-usage__value">{displayCount}</strong>
                    <span>{text.slice(displayCount.length)}</span>
                </>
            ) : text}
        </li>
    );
};

const UsageSection = ({ section, pluginIconBaseUrl }) => {
    const { id, iconPath, label, lines } = section;
    const headingId = `pp-hub-usage-heading-${id}`;

    return (
        <section className="pp-hub-usage__section" aria-labelledby={headingId}>
            <div className="pp-hub-usage__section-heading">
                {iconPath ? (
                    <img src={`${pluginIconBaseUrl}/${iconPath}-96x96.png`} width={40} height={40} alt="" />
                ) : (
                    <span className="pp-hub-usage__icon"><Dashicon icon="admin-plugins" aria-hidden="true" /></span>
                )}
                <h2 id={headingId}>{label}</h2>
            </div>
            <ul className="pp-hub-usage__metrics" role="list">
                {lines.map((line) => <UsageMetric key={line.id} {...line} />)}
            </ul>
        </section>
    );
};

export const UsagePage = ({ logoUrl, pluginIconBaseUrl, sections, refreshUrl, refreshAction, refreshNonce }) => {
    const [isRefreshing, setIsRefreshing] = useState(false);

    return (
        <AdminPageLayout
            title={__('Usage', 'publishpress-hub')}
            logoUrl={logoUrl}
            titleChildren={
                <form action={refreshUrl} method="post" onSubmit={() => setIsRefreshing(true)}>
                    <input type="hidden" name="action" value={refreshAction} />
                    <input type="hidden" name="_wpnonce" value={refreshNonce} />
                    <Button
                        type="submit"
                        variant="secondary"
                        icon="update"
                        isBusy={isRefreshing}
                        disabled={isRefreshing}
                    >
                        {__('Refresh counts', 'publishpress-hub')}
                    </Button>
                </form>
            }
        >
            <div className="pp-hub-usage">
                <p className="pp-hub-usage__privacy">
                    <span>
                        {__('PublishPress does not collect this information. These counts stay on this site.', 'publishpress-hub')}
                    </span>
                </p>
                {sections.length === 0 ? (
                    <Card>
                        <CardBody className="pp-hub-usage__empty">
                            <svg
                                className="pp-hub-usage__empty-illustration"
                                viewBox="0 0 120 120"
                                aria-hidden="true"
                                focusable="false"
                            >
                                <circle className="pp-hub-usage__empty-disc" cx="60" cy="60" r="60" />
                                <g className="pp-hub-usage__empty-glyph">
                                    <rect x="40" y="39" width="40" height="42" rx="4" />
                                    <path d="M49 70V63m11 7V55m11 15V49" />
                                </g>
                            </svg>
                            <h2>{__('No usage data yet', 'publishpress-hub')}</h2>
                            <p>
                                {__('Usage counts will appear here when an active PublishPress plugin provides them.', 'publishpress-hub')}
                            </p>
                        </CardBody>
                    </Card>
                ) : (
                    sections.map((section) => (
                        <UsageSection key={section.id} section={section} pluginIconBaseUrl={pluginIconBaseUrl} />
                    ))
                )}
            </div>
        </AdminPageLayout>
    );
};
