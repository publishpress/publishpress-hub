import { createRoot } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';

import { SupportPage } from './components/pages/support-page';
import { getCurrentTheme, setTheme } from './utils/themeController';

const { apiNonce } = window.ppHubSupportPageConfig || {};
const container = document.getElementById('publishpress-hub-support-page-container');

if (container) {
    if (apiNonce) {
        apiFetch.use(apiFetch.createNonceMiddleware(apiNonce));
    }

    createRoot(container).render(<SupportPage />);
    setTheme(getCurrentTheme());
}
