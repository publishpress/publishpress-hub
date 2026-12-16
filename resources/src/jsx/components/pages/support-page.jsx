import { useEffect, useState } from '@wordpress/element';
import { Card, CardBody, Notice, SelectControl, TextControl } from '@wordpress/components';
import Button from '../buttons/button';
import apiFetch from '@wordpress/api-fetch';

import { __, _n, sprintf } from '@publishpress-hub/i18n';

import { AdminPageLayout } from '../admin-page';

const { logoUrl, buyUrl } = window.ppHubSupportPageConfig || {};
const ticketsPath = '/publishpress-hub/v1/support/tickets';
const ticketsPerPage = 8;
const maxAttachmentFiles = 5;
const maxAttachmentBytes = 2 * 1024 * 1024;
const attachmentTypes = '.png,.jpg,.jpeg,.gif,.webp,.pdf,.txt';
const supportWriteKey = (operation) => 'pp-hub-support-write:' + window.location.pathname + ':' + operation;

const getSupportRequestId = (operation) => {
    const key = supportWriteKey(operation);
    const saved = window.sessionStorage.getItem(key);
    if (/^\d{10}-[a-f0-9-]{36}$/.test(saved || '')) {
        return saved;
    }

    const bytes = window.crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
    const requestId = [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
    const token = Math.floor(Date.now() / 1000) + '-' + requestId;
    window.sessionStorage.setItem(key, token);
    return token;
};

const attachmentHelp = () => __('PNG, JPEG, GIF, WebP, PDF or TXT. Up to 5 files, 2 MB each.', 'publishpress-hub');

const TicketAttachments = ({ id, attachments, setAttachments, disabled }) => {
    const [attachmentError, setAttachmentError] = useState('');
    const helpId = id + '-help';

    const addAttachments = (event) => {
        const files = [...event.target.files];
        event.target.value = '';
        if (
            attachments.length + files.length > maxAttachmentFiles
            || files.some((file) => !file.size || file.size > maxAttachmentBytes || !/\.(png|jpe?g|gif|webp|pdf|txt)$/i.test(file.name))
        ) {
            setAttachmentError(attachmentHelp());
            return;
        }

        setAttachments([...attachments, ...files]);
        setAttachmentError('');
    };

    return (
        <div className="pp-hub-support__uploads">
            <label htmlFor={id}>{__('Attachments', 'publishpress-hub')}</label>
            <input
                id={id}
                type="file"
                multiple
                accept={attachmentTypes}
                disabled={disabled || attachments.length >= maxAttachmentFiles}
                aria-describedby={helpId}
                onChange={addAttachments}
            />
            <p id={helpId}>
                {attachmentHelp()}{' '}
                {__('Files are sent to support as supplied. Remove passwords, license keys, and other credentials before uploading.', 'publishpress-hub')}
            </p>
            {attachmentError && <p role="alert">{attachmentError}</p>}
            {attachments.length > 0 && (
                <ul>
                    {attachments.map((file, index) => (
                        <li key={`${file.name}-${index}`}>
                            <span>{file.name}</span>
                            <Button
                                type="button"
                                variant="secondary"
                                disabled={disabled}
                                aria-label={sprintf(
                                    /* translators: %s: attachment file name. */
                                    __('Remove %s', 'publishpress-hub'),
                                    file.name,
                                )}
                                onClick={() => {
                                    setAttachments(attachments.filter((_, position) => position !== index));
                                    setAttachmentError('');
                                }}
                            >
                                {__('Remove', 'publishpress-hub')}
                            </Button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

const SupportLoading = ({ label, className = '' }) => (
    <div className={`pp-hub-support__loading ${className}`} role="status">
        <span className="pp-hub-support__loading-label">{label}</span>
        <div aria-hidden="true" className="pp-hub-support__skeleton">
            <span />
            <span />
            <span />
            <span />
            <span />
        </div>
    </div>
);

const formatMessageTime = (value) => new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
}).format(new Date(value));

const ticketEditorId = 'pp-hub-support-ticket-editor';
const replyEditorId = 'pp-hub-support-reply-editor';

const getEditorMessage = (id, fallback) => {
    const editor = window.tinymce?.get(id);
    return {
        message: editor?.getContent() ?? fallback,
        format: editor ? 'html' : 'text',
    };
};

const TicketEditor = ({ id, label, help, value, onChange, disabled, focusOnMount = false }) => {
    useEffect(() => {
        const api = window.wp?.editor;
        if (!api?.initialize || !window.tinymce) {
            if (focusOnMount) {
                document.getElementById(id)?.focus();
            }
            return;
        }

        api.initialize(id, {
            tinymce: {
                wpautop: true,
                menubar: false,
                statusbar: false,
                toolbar1: 'bold,italic,blockquote,bullist,numlist,link,unlink,undo,redo',
                toolbar2: '',
                setup: (editor) => {
                    editor.on('input change undo redo SetContent', () => onChange(editor.getContent()));
                    if (focusOnMount) {
                        editor.on('init', () => editor.focus());
                    }
                },
            },
            quicktags: false,
            mediaButtons: false,
        });

        return () => api.remove(id);
    }, [id, onChange, focusOnMount]);

    return (
        <div className="pp-hub-support__editor">
            <label htmlFor={id}>{label}</label>
            <textarea
                id={id}
                defaultValue={value}
                onChange={(event) => onChange(event.target.value)}
                aria-describedby={help ? id + '-help' : undefined}
                rows={focusOnMount ? 5 : 8}
                disabled={disabled}
            />
            {help && <p id={id + '-help'}>{help}</p>}
        </div>
    );
};

const TicketStatus = ({ status, statusLabel, awaitingFirstReply }) => {
    const state = awaitingFirstReply ? 'new' : status;
    const label = awaitingFirstReply ? __('New', 'publishpress-hub') : statusLabel;

    return label && (
        <span
            className={`pp-hub-support__status pp-hub-support__status--${state || 'unknown'}`}
            title={awaitingFirstReply ? __('Awaiting first reply', 'publishpress-hub') : undefined}
        >
            {label}
        </span>
    );
};

const siteDetailsPattern = /\n{2,}Site URL:[ \t]*([^\n]+)\n+Site admin email:[ \t]*([^\n]+)\n+Plugin family:[ \t]*([^\n]+)\n+Installed versions:[ \t]*([^\n]*)\n+License item ID:[ \t]*(\d+)\s*$/;

const ticketLabel = (id) => sprintf(
    /* translators: %s: ticket number. */
    __('Ticket #%s', 'publishpress-hub'),
    id,
);

export const SupportPage = () => {
    const [support, setSupport] = useState(null);
    const [selectedId, setSelectedId] = useState('');
    const [thread, setThread] = useState(null);
    const [ticketSummaries, setTicketSummaries] = useState({});
    const [family, setFamily] = useState('');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [attachments, setAttachments] = useState([]);
    const [replyAttachments, setReplyAttachments] = useState([]);
    const [reply, setReply] = useState('');
    const [busy, setBusy] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isTestingConnection, setIsTestingConnection] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [isSendingReply, setIsSendingReply] = useState(false);
    const [notice, setNotice] = useState(null);
    const [isComposing, setIsComposing] = useState(false);
    const [isReplying, setIsReplying] = useState(false);
    const [visibleCount, setVisibleCount] = useState(ticketsPerPage);
    const visibleIds = support && [...support.ids].sort((first, second) => {
        const firstActivity = Date.parse(ticketSummaries[first]?.updatedAt) || (support.activity?.[first] || 0) * 1000;
        const secondActivity = Date.parse(ticketSummaries[second]?.updatedAt) || (support.activity?.[second] || 0) * 1000;
        return secondActivity - firstActivity || second - first;
    }).slice(0, visibleCount);

    const rememberSummary = (id, ticket) => {
        const { subject, number, status, statusLabel, updatedAt, unread, awaitingFirstReply } = ticket;
        setSupport((current) => current && ({
            ...current,
            unread: { ...current.unread, [id]: unread || 0 },
        }));
        setTicketSummaries((summaries) => ({
            ...summaries,
            [id]: { subject, number, status, statusLabel, updatedAt, awaitingFirstReply },
        }));
    };

    const showError = (error, placement) => setNotice({
        placement,
        status: 'error',
        message: error.message || __('The support request failed. Please try again.', 'publishpress-hub'),
    });

    const loadThread = async (id) => {
        if (selectedId !== String(id)) {
            setSelectedId(String(id));
            setThread(null);
            setIsReplying(false);
        }

        if (id) {
            const ticket = await apiFetch({ path: ticketsPath + '/' + id });
            setThread(ticket);
            rememberSummary(id, ticket);
        }
    };

    const runAction = async (action, placement) => {
        setBusy(true);
        setNotice(null);

        try {
            await action();
        } catch (error) {
            showError(error, placement);
        } finally {
            setBusy(false);
        }
    };

    const loadSupport = () => runAction(async () => {
        const data = await apiFetch({ path: ticketsPath });
        setSupport(data);
        setTicketSummaries(data.tickets || {});
        setSelectedId('');
        setThread(null);
    });

    const showMoreTickets = async () => {
        if (!support.nextPage) {
            setVisibleCount((count) => count + ticketsPerPage);
            return;
        }

        setIsLoadingMore(true);
        await runAction(async () => {
            const data = await apiFetch({ path: ticketsPath + '?page=' + support.nextPage });
            setTicketSummaries((current) => ({ ...current, ...data.tickets }));
            setSupport((current) => ({
                ...current,
                nextPage: data.nextPage,
                activity: data.activity,
                unread: data.unread,
            }));
            setVisibleCount((count) => count + ticketsPerPage);
        });
        setIsLoadingMore(false);
    };

    useEffect(() => {
        loadSupport();
    }, []);

    useEffect(() => {
        if (!support?.unread) {
            return;
        }

        const unread = Object.values(support.unread).reduce((total, count) => total + count, 0);
        for (const badge of document.querySelectorAll('[data-pp-hub-count="support"], [data-pp-hub-count="combined"]')) {
            const isCombined = badge.dataset.ppHubCount === 'combined';
            const count = isCombined ? unread + Number(badge.dataset.updates) : unread;
            const text = count.toLocaleString();
            const label = isCombined
                ? _n('%s Hub notification', '%s Hub notifications', count, 'publishpress-hub')
                : _n('%s unread support reply', '%s unread support replies', count, 'publishpress-hub');
            badge.firstElementChild.textContent = text;
            badge.lastElementChild.textContent = sprintf(label, text);
            badge.hidden = count === 0;
            badge.style.display = count === 0 ? 'none' : '';
        }
        const toolbar = document.getElementById('wp-admin-bar-pp-hub-unread-support');
        const toolbarLabel = toolbar?.querySelector('.pp-hub-toolbar-label');
        if (toolbarLabel) {
            toolbarLabel.textContent = sprintf(
                /* translators: %s: Number of unread support replies. */
                _n('%s unread support reply', '%s unread support replies', unread, 'publishpress-hub'),
                unread.toLocaleString(),
            );
            toolbar.classList.toggle('is-empty', unread === 0);
        }
    }, [support?.unread]);

    const submitSupportWrite = async (operation, path, body) => {
        body.append('request_id', getSupportRequestId(operation));
        try {
            const result = await apiFetch({ path, method: 'POST', body });
            window.sessionStorage.removeItem(supportWriteKey(operation));
            return result;
        } catch (error) {
            if (error?.code === 'support_write_expired') {
                window.sessionStorage.removeItem(supportWriteKey(operation));
            }
            throw error;
        }
    };

    const submitTicket = (event) => {
        event.preventDefault();

        runAction(async () => {
            const body = new FormData();
            body.append('family', family);
            body.append('subject', subject);
            const details = getEditorMessage(ticketEditorId, message);
            body.append('message', details.message);
            body.append('format', details.format);
            attachments.forEach((file) => body.append('attachments[]', file));
            const result = await submitSupportWrite('ticket', ticketsPath, body);

            setSupport((previous) => ({
                ...previous,
                ids: [result.id, ...previous.ids.filter((id) => id !== result.id)],
                activity: { ...previous.activity, [result.id]: Date.now() / 1000 },
            }));
            setIsComposing(false);
            setSubject('');
            setMessage('');
            setAttachments([]);
            setReply('');
            setNotice({ status: 'success', message: __('Support ticket sent.', 'publishpress-hub') });
            try {
                await loadThread(result.id);
            } catch {
                // FreeScout can take a moment to make a new conversation available for reads.
            }
        }, 'ticket');
    };

    const refreshThread = async () => {
        setIsRefreshing(true);
        await runAction(() => loadThread(selectedId));
        setIsRefreshing(false);
    };

    const submitReply = async (event) => {
        event.preventDefault();
        setIsSendingReply(true);

        await runAction(async () => {
            const details = getEditorMessage(replyEditorId, reply);
            const operation = 'reply-' + selectedId;
            const body = new FormData();
            body.append('message', details.message);
            body.append('format', details.format);
            replyAttachments.forEach((file) => body.append('attachments[]', file));
            const result = await submitSupportWrite(operation, ticketsPath + '/' + selectedId + '/reply', body);

            setReply('');
            setReplyAttachments([]);
            setIsReplying(false);
            setNotice({ status: 'success', message: __('Reply sent.', 'publishpress-hub') });

            if (result.reply) {
                const sent = {
                    ...result.reply,
                    id: result.reply.id || 'sent-' + Date.now(),
                    attachments: replyAttachments.map((file, index) => ({ id: index, fileName: file.name })),
                };
                const updatedThread = {
                    ...thread,
                    status: 'active',
                    statusLabel: __('Open', 'publishpress-hub'),
                    updatedAt: sent.createdAt,
                    threads: [...(thread.threads || []), sent],
                };
                setThread(updatedThread);
                rememberSummary(selectedId, updatedThread);
            } else {
                await loadThread(selectedId);
            }
        }, 'reply');

        setIsSendingReply(false);
    };

    const selectThread = (id) => {
        setReply('');
        setReplyAttachments([]);
        runAction(() => loadThread(id));
    };

    const copyConnectionDetails = async (details) => {
        let copyFeedback;
        try {
            await navigator.clipboard.writeText(details);
            copyFeedback = __('Connection details copied.', 'publishpress-hub');
        } catch {
            copyFeedback = __('Copy the details manually from the text above.', 'publishpress-hub');
        }
        setNotice((current) => current?.details === details ? { ...current, copyFeedback } : current);
    };

    const testConnection = async () => {
        setIsTestingConnection(true);
        await runAction(async () => {
            const result = await apiFetch({
                path: '/publishpress-hub/v1/support/connection-test',
                method: 'POST',
                data: { family },
            });
            if (result.support === 'authorized') {
                setNotice({
                    status: 'success',
                    message: __('Your site is connected to PublishPress Support. You can submit a ticket.', 'publishpress-hub'),
                });
                return;
            }

            const messages = {
                no_stored_license: __('Activate a PublishPress license on this site, then test the connection again.', 'publishpress-hub'),
                rate_limited: __('Too many connection tests were run. Wait a few minutes and try again.', 'publishpress-hub'),
                transport_error: __('Your site could not reach PublishPress Support. Try again in a few minutes.', 'publishpress-hub'),
                license_not_recognized: __('PublishPress Support could not verify the license used in this test.', 'publishpress-hub'),
                license_inactive: __('The license used in this test is inactive. Check its status and try again.', 'publishpress-hub'),
                site_inactive: __('The license used in this test is not active for this site.', 'publishpress-hub'),
                product_mismatch: __('PublishPress Support could not verify that this license covers the tested plugin.', 'publishpress-hub'),
            };

            setNotice({
                status: 'warning',
                message: messages[result.edd === 'no_stored_license' ? result.edd : result.support]
                    || __('The connection test failed. Try again, or share the technical details with PublishPress Support.', 'publishpress-hub'),
                details: result.item_id ? JSON.stringify({
                    site: result.site,
                    item_id: result.item_id,
                    edd: result.edd,
                    support: result.support,
                    http_status: result.http_status,
                }, null, 2) : null,
            });
        });
        setIsTestingConnection(false);
    };

    const firstMessage = thread?.threads?.[0];
    const siteDetails = firstMessage?.isCustomer ? firstMessage.body.match(siteDetailsPattern) : null;

    return (
        <AdminPageLayout
            showSupportLink={false}
            title={__('Support', 'publishpress-hub')}
            logoUrl={logoUrl}
            titleChildren={(
                <>
                    <Button
                        variant="secondary"
                        disabled={busy}
                        isLoading={isTestingConnection}
                        onClick={testConnection}
                    >
                        {__('Test Support Connection', 'publishpress-hub')}
                    </Button>
                    {support?.licensed && (
                        <Button
                            variant={isComposing ? 'secondary' : 'primary'}
                            disabled={busy}
                            onClick={() => setIsComposing(!isComposing)}
                        >
                            {isComposing
                                ? __('Back to tickets', 'publishpress-hub')
                                : __('New ticket', 'publishpress-hub')}
                        </Button>
                    )}
                </>
            )}
        >
            <div className="pp-hub-support" aria-busy={busy}>
                {notice && !notice.placement && (
                    <Notice status={notice.status} onRemove={() => setNotice(null)}>
                        {notice.message}
                        {notice.details && (
                            <details>
                                <summary>{__('Technical details', 'publishpress-hub')}</summary>
                                <pre>{notice.details}</pre>
                                <Button variant="secondary" onClick={() => copyConnectionDetails(notice.details)}>
                                    {__('Copy technical details', 'publishpress-hub')}
                                </Button>
                                {notice.copyFeedback && <p role="status">{notice.copyFeedback}</p>}
                            </details>
                        )}
                    </Notice>
                )}
                <Card className={support?.licensed && !isComposing && support.ids.length
                    ? 'pp-hub-support__card pp-hub-support__card--workspace'
                    : 'pp-hub-support__card'}
                >
                    <CardBody>
                        {!support && busy && (
                            <SupportLoading label={__('Loading support tickets…', 'publishpress-hub')} />
                        )}
                        {!support && !busy && (
                            <Button variant="secondary" onClick={loadSupport}>
                                {__('Try again', 'publishpress-hub')}
                            </Button>
                        )}
                        {support && !support.licensed && (
                            <>
                                <div className="pp-hub-support__heading">
                                    <h2>{__('Support tickets', 'publishpress-hub')}</h2>
                                </div>
                                <p>{__('You need a valid PublishPress license to use support tickets.', 'publishpress-hub')}</p>
                                <Button variant="primary" href={buyUrl} target="_blank" rel="noopener noreferrer">
                                    {__('Buy a license', 'publishpress-hub')}
                                </Button>
                            </>
                        )}
                        {support?.licensed && (
                            <>
                                {isComposing && (
                                    <div className="pp-hub-support__heading">
                                        <h2>{__('New support ticket', 'publishpress-hub')}</h2>
                                    </div>
                                )}
                                {isComposing ? (
                                    <form className="pp-hub-support__form" onSubmit={submitTicket}>
                                        <SelectControl
                                            label={__('Plugin', 'publishpress-hub')}
                                            value={family}
                                            onChange={setFamily}
                                            options={[
                                                { label: __('Select a plugin', 'publishpress-hub'), value: '' },
                                                ...support.families.map(({ slug, name }) => ({ value: slug, label: name })),
                                            ]}
                                            disabled={busy || !support.families.length}
                                            help={!support.families.length
                                                ? __('No supported PublishPress plugins are installed on this site.', 'publishpress-hub')
                                                : undefined}
                                            __nextHasNoMarginBottom
                                        />
                                        <TextControl
                                            label={__('Subject', 'publishpress-hub')}
                                            value={subject}
                                            onChange={setSubject}
                                            maxLength={255}
                                            disabled={busy}
                                            __nextHasNoMarginBottom
                                        />
                                        <TicketEditor
                                            id={ticketEditorId}
                                            label={__('Ticket details', 'publishpress-hub')}
                                            help={__('Describe the issue and include any steps that help us reproduce it.', 'publishpress-hub')}
                                            value={message}
                                            onChange={setMessage}
                                            disabled={busy}
                                        />
                                        <TicketAttachments
                                            id="pp-hub-support-attachments"
                                            attachments={attachments}
                                            setAttachments={setAttachments}
                                            disabled={busy}
                                        />
                                        <div className="pp-hub-support__actions">
                                            <Button
                                                type="submit"
                                                variant="primary"
                                                disabled={busy || !family || !subject.trim() || !message.trim()}
                                                isLoading={busy}
                                            >
                                                {__('Send ticket', 'publishpress-hub')}
                                            </Button>
                                        </div>
                                        {notice?.placement === 'ticket' && (
                                            <Notice status="error" onRemove={() => setNotice(null)}>
                                                {notice.message}
                                            </Notice>
                                        )}
                                    </form>
                                ) : (
                                    <div className={support.ids.length
                                        ? `pp-hub-support__workspace${siteDetails ? ' pp-hub-support__workspace--with-details' : ''}`
                                        : undefined}
                                    >
                                        {support.ids.length === 0 ? (
                                            <p className="pp-hub-support__empty">
                                                {__('You have no support tickets for this site.', 'publishpress-hub')}
                                            </p>
                                        ) : (
                                            <nav className="pp-hub-support__history" aria-label={__('Ticket history', 'publishpress-hub')}>
                                                <div className="pp-hub-support__history-heading">
                                                    <h3>{__('Tickets', 'publishpress-hub')}</h3>
                                                    <span className="pp-hub-support__history-count">{support.ids.length}</span>
                                                </div>
                                                <div className="pp-hub-support__history-scroll">
                                                    <ul>
                                                        {visibleIds.map((id) => {
                                                            const summary = ticketSummaries[id];
                                                            const selected = selectedId === String(id);
                                                            const unread = support.unread?.[id] || 0;
                                                            return (
                                                                <li key={id}>
                                                                    <button
                                                                        type="button"
                                                                        aria-current={selected ? 'true' : undefined}
                                                                        disabled={busy}
                                                                        onClick={() => selectThread(id)}
                                                                    >
                                                                        <span className="pp-hub-support__ticket-title">
                                                                            <strong>{summary?.subject || ticketLabel(id)}</strong>
                                                                            {unread > 0 && (
                                                                                <span
                                                                                    className="pp-hub-support__ticket-unread"
                                                                                    aria-label={sprintf(
                                                                                        /* translators: %s: unread replies. */
                                                                                        __('Unread replies: %s', 'publishpress-hub'),
                                                                                        unread,
                                                                                    )}
                                                                                >{unread}</span>
                                                                            )}
                                                                        </span>
                                                                        {summary && (
                                                                            <span className="pp-hub-support__ticket-id">{ticketLabel(summary.number || id)}</span>
                                                                        )}
                                                                        {summary && (
                                                                            <span className="pp-hub-support__history-meta">
                                                                                <TicketStatus {...summary} />
                                                                                {summary.updatedAt && (
                                                                                    <time dateTime={summary.updatedAt} title={formatMessageTime(summary.updatedAt)}>
                                                                                        {new Date(summary.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                                                                    </time>
                                                                                )}
                                                                            </span>
                                                                        )}
                                                                    </button>
                                                                </li>
                                                            );
                                                        })}
                                                    </ul>
                                                    {!support.nextPage && support.ids.some((id) => !ticketSummaries[id]?.subject) && (
                                                        <p className="pp-hub-support__history-note" role="status">
                                                            {__('Some ticket titles could not be loaded. You can still select a ticket by number.', 'publishpress-hub')}
                                                        </p>
                                                    )}
                                                    {(support.ids.length > visibleCount || support.nextPage) && (
                                                        <div className="pp-hub-support__history-more">
                                                            <Button
                                                                variant="secondary"
                                                                icon={isLoadingMore ? undefined : 'arrow-down-alt2'}
                                                                disabled={busy}
                                                                isLoading={isLoadingMore}
                                                                onClick={showMoreTickets}
                                                            >
                                                                {__('Show more tickets', 'publishpress-hub')}
                                                            </Button>
                                                        </div>
                                                    )}
                                                </div>
                                            </nav>
                                        )}
                                        {!busy && !selectedId && support.ids.length > 0 && (
                                            <div className="pp-hub-support__thread pp-hub-support__choose-ticket">
                                                <h3>{__('Select a ticket', 'publishpress-hub')}</h3>
                                                <p>{__('Choose a conversation to read its replies.', 'publishpress-hub')}</p>
                                            </div>
                                        )}
                                        {busy && !thread && support.ids.length > 0 && (
                                            <SupportLoading
                                                className="pp-hub-support__thread"
                                                label={__('Loading conversation…', 'publishpress-hub')}
                                            />
                                        )}
                                        {!busy && !thread && selectedId && (
                                            <div className="pp-hub-support__thread">
                                                <Button variant="secondary" onClick={() => runAction(() => loadThread(selectedId))}>
                                                    {__('Try again', 'publishpress-hub')}
                                                </Button>
                                            </div>
                                        )}
                                        {thread && (
                                            <section className="pp-hub-support__thread" aria-labelledby="pp-hub-support-subject">
                                                <header className="pp-hub-support__thread-header">
                                                    <div>
                                                        <h3 id="pp-hub-support-subject">{thread.subject}</h3>
                                                        <div className="pp-hub-support__ticket-meta">
                                                            <span className="pp-hub-support__ticket-number">{ticketLabel(thread.number || thread.id)}</span>
                                                            <TicketStatus {...thread} />
                                                        </div>
                                                    </div>
                                                    <div className="pp-hub-support__actions">
                                                        <Button variant="secondary" disabled={busy} isLoading={isRefreshing} onClick={refreshThread}>
                                                            {__('Refresh', 'publishpress-hub')}
                                                        </Button>
                                                        <Button
                                                            variant={isReplying ? 'secondary' : 'primary'}
                                                            disabled={busy}
                                                            aria-expanded={isReplying}
                                                            onClick={() => setIsReplying(!isReplying)}
                                                        >
                                                            {isReplying ? __('Hide reply', 'publishpress-hub') : __('Reply', 'publishpress-hub')}
                                                        </Button>
                                                    </div>
                                                </header>
                                                {isReplying && (
                                                    <form id="pp-hub-support-reply" className="pp-hub-support__form pp-hub-support__form--reply" onSubmit={submitReply}>
                                                        <TicketEditor
                                                            id={replyEditorId}
                                                            label={__('Reply', 'publishpress-hub')}
                                                            value={reply}
                                                            onChange={setReply}
                                                            disabled={busy}
                                                            focusOnMount
                                                        />
                                                        <TicketAttachments
                                                            id="pp-hub-support-reply-attachments"
                                                            attachments={replyAttachments}
                                                            setAttachments={setReplyAttachments}
                                                            disabled={busy}
                                                        />
                                                        <div className="pp-hub-support__actions">
                                                            <Button type="submit" variant="primary" disabled={busy || !reply.trim()} isLoading={isSendingReply}>
                                                                {__('Send reply', 'publishpress-hub')}
                                                            </Button>
                                                        </div>
                                                        {notice?.placement === 'reply' && (
                                                            <Notice status="error" onRemove={() => setNotice(null)}>
                                                                {notice.message}
                                                            </Notice>
                                                        )}
                                                    </form>
                                                )}
                                                <div className="pp-hub-support__messages">
                                                    {[...(thread.threads || [])].reverse().map(({ id, sender, isCustomer, body, formattedBody, createdAt, attachments }) => (
                                                        <article key={id} className={isCustomer
                                                            ? 'pp-hub-support__message'
                                                            : 'pp-hub-support__message pp-hub-support__message--support'}
                                                        >
                                                            <span className="pp-hub-support__sender-mark" aria-hidden="true">
                                                                {sender.trim().slice(0, 1).toUpperCase()}
                                                            </span>
                                                            <div>
                                                                <div className="pp-hub-support__message-header">
                                                                    <strong>{sender}</strong>
                                                                    {createdAt && (
                                                                        <time dateTime={createdAt}>{Number.isNaN(Date.parse(createdAt)) ? createdAt : formatMessageTime(createdAt)}</time>
                                                                    )}
                                                                </div>
                                                                {formattedBody ? (
                                                                    <div className="pp-hub-support__message-body pp-hub-support__formatted" dangerouslySetInnerHTML={{ __html: formattedBody }} />
                                                                ) : body && (
                                                                    <p className="pp-hub-support__message-body">
                                                                        {siteDetails && id === firstMessage.id ? body.slice(0, siteDetails.index) : body}
                                                                    </p>
                                                                )}
                                                                {(attachments || []).map(({ id: attachmentId, fileUrl, fileName }) => (
                                                                    /^https?:\/\//i.test(fileUrl) ? (
                                                                        <a
                                                                            className="pp-hub-support__attachment"
                                                                            key={attachmentId}
                                                                            href={fileUrl}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                        >
                                                                            {fileName}
                                                                            <span className="screen-reader-text">
                                                                                {' '}{__('(opens in a new tab)', 'publishpress-hub')}
                                                                            </span>
                                                                        </a>
                                                                    ) : (
                                                                        <span className="pp-hub-support__attachment" key={attachmentId}>{fileName}</span>
                                                                    )
                                                                ))}
                                                            </div>
                                                        </article>
                                                    ))}
                                                </div>
                                            </section>
                                        )}
                                        {siteDetails && (
                                            <aside className="pp-hub-support__details" aria-labelledby="pp-hub-support-site-details">
                                                <h3 id="pp-hub-support-site-details">{__('Site information', 'publishpress-hub')}</h3>
                                                <dl>
                                                    <dt>{__('Site URL', 'publishpress-hub')}</dt><dd>{siteDetails[1]}</dd>
                                                    <dt>{__('Site admin email', 'publishpress-hub')}</dt><dd>{siteDetails[2]}</dd>
                                                    <dt>{__('Plugin name', 'publishpress-hub')}</dt><dd>{support.pluginNames?.[siteDetails[3].trim()] ?? siteDetails[3]}</dd>
                                                    {siteDetails[4] && <>
                                                        <dt>{__('Installed versions', 'publishpress-hub')}</dt><dd>{siteDetails[4]}</dd>
                                                    </>}
                                                    <dt>{__('License item ID', 'publishpress-hub')}</dt><dd>{siteDetails[5]}</dd>
                                                </dl>
                                            </aside>
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                    </CardBody>
                </Card>
            </div>
        </AdminPageLayout>
    );
};
