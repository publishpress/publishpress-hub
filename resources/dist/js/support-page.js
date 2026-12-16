/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./resources/src/jsx/components/admin-page/container.jsx"
/*!***************************************************************!*\
  !*** ./resources/src/jsx/components/admin-page/container.jsx ***!
  \***************************************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AdminPageContainer: () => (/* binding */ AdminPageContainer),
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_0__);
/**
 * Admin page container.
 *
 * @package PublishPress\Hub\Presentation\Asset\src\jsx\components\admin-page\container
 * @author PublishPress
 * @copyright Copyright (c) 2026, PublishPress
 * @license GPL v2 or later
 * @since 1.0.0
 */


const AdminPageContainer = ({
  className = '',
  variant = 'contained',
  // 'contained' | 'fullwidth'
  children
}) => {
  const baseClass = 'pp-hub-admin-page-container';
  const variantClass = `pp-hub-${variant}`;
  const combinedClassName = `${baseClass} ${variantClass} pp-hub-root ${className}`.trim();
  return /*#__PURE__*/React.createElement("div", {
    id: "publishpress-hub-admin-page-container",
    className: combinedClassName,
    "data-theme": "default"
  }, children, /*#__PURE__*/React.createElement(_wordpress_components__WEBPACK_IMPORTED_MODULE_0__.SlotFillProvider, null, /*#__PURE__*/React.createElement(_wordpress_components__WEBPACK_IMPORTED_MODULE_0__.Popover.Slot, null)));
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (AdminPageContainer);

/***/ },

/***/ "./resources/src/jsx/components/admin-page/footer.jsx"
/*!************************************************************!*\
  !*** ./resources/src/jsx/components/admin-page/footer.jsx ***!
  \************************************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Footer: () => (/* binding */ Footer)
/* harmony export */ });
/* harmony import */ var _wordpress_escape_html__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/escape-html */ "./node_modules/@wordpress/escape-html/build-module/index.mjs");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @publishpress-hub/i18n */ "@publishpress-hub/i18n");
/* harmony import */ var _publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_2__);



const FooterComponent = ({
  pluginSlug,
  pluginName,
  pluginDocumentationUrl,
  pluginAboutUrl,
  pluginSupportUrl,
  logoUrl
}) => {
  const stars = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => Array(5).fill('<span class="dashicons dashicons-star-filled" aria-hidden="true"></span>').join(''), []);
  return /*#__PURE__*/React.createElement("footer", {
    className: "pp-hub-footer"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-footer-rating"
  }, /*#__PURE__*/React.createElement("a", {
    href: `//wordpress.org/support/plugin/${pluginSlug}/reviews/#new-post`,
    target: "_blank",
    rel: "noopener noreferrer"
  }, /*#__PURE__*/React.createElement("span", {
    dangerouslySetInnerHTML: {
      __html: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_2__.sprintf)(/* translators: %s is the plugin name, %s is the rating */
      (0,_wordpress_escape_html__WEBPACK_IMPORTED_MODULE_0__.escapeHTML)((0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('If you like %s please leave us a %s rating. Thank you!', 'publishpress-hub')), `<strong>${(0,_wordpress_escape_html__WEBPACK_IMPORTED_MODULE_0__.escapeHTML)(pluginName)}</strong>,`, `<span className="pp-hub-footer-stars">${stars}</span>`)
    }
  }))), /*#__PURE__*/React.createElement("hr", {
    className: "pp-hub-footer-separator"
  }), /*#__PURE__*/React.createElement("nav", {
    className: "pp-hub-footer-nav"
  }, /*#__PURE__*/React.createElement("ul", null, /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: pluginAboutUrl,
    target: "_blank",
    rel: "noopener noreferrer",
    title: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_2__.sprintf)(/* translators: %s is the plugin name */
    (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('About %s', 'publishpress-hub'), pluginName)
  }, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('About', 'publishpress-hub'))), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: pluginDocumentationUrl,
    target: "_blank",
    rel: "noopener noreferrer",
    title: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_2__.sprintf)(/* translators: %s is the plugin name */
    (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Documentation for %s', 'publishpress-hub'), pluginName)
  }, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Documentation', 'publishpress-hub'))), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: pluginSupportUrl,
    target: "_blank",
    rel: "noopener noreferrer",
    title: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_2__.sprintf)(/* translators: %s is the plugin name */
    (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Contact the %s team', 'publishpress-hub'), pluginName)
  }, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Contact', 'publishpress-hub'))))), /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-footer-logo"
  }, /*#__PURE__*/React.createElement("a", {
    href: "https://publishpress.com",
    target: "_blank",
    rel: "noopener noreferrer"
  }, /*#__PURE__*/React.createElement("img", {
    src: logoUrl,
    alt: "PublishPress"
  }))));
};
const Footer = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.memo)(FooterComponent);

/***/ },

/***/ "./resources/src/jsx/components/admin-page/header.jsx"
/*!************************************************************!*\
  !*** ./resources/src/jsx/components/admin-page/header.jsx ***!
  \************************************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AdminPageHeader: () => (/* binding */ AdminPageHeader),
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _buttons_button__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../buttons/button */ "./resources/src/jsx/components/buttons/button.jsx");
/* harmony import */ var _publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @publishpress-hub/i18n */ "@publishpress-hub/i18n");
/* harmony import */ var _publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_2__);
/**
 * Admin page header.
 *
 * @package PublishPress\Hub\Presentation\Asset\src\jsx\components\admin-page\header
 * @author PublishPress
 * @copyright Copyright (c) 2026, PublishPress
 * @license GPL v2 or later
 * @since 1.0.0
 */





// Constants moved outside to prevent recreation
const BASE_HEADER_CLASS = "pp-hub-admin-page-header";
const COMPACT_HEADER_CLASS = "pp-hub-admin-page-header pp-hub-admin-page-header--compact";
const LOGO_ALT_TEXT = "PublishPress";
const LOGO_TEXT = "Hub";
const AdminPageHeaderComponent = ({
  logoUrl,
  children,
  compact = false,
  showSupportLink = true
}) => {
  // Memoize the header class computation
  const headerClass = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    return compact ? COMPACT_HEADER_CLASS : BASE_HEADER_CLASS;
  }, [compact]);
  return /*#__PURE__*/React.createElement("div", {
    className: headerClass
  }, /*#__PURE__*/React.createElement("img", {
    src: logoUrl,
    alt: LOGO_ALT_TEXT,
    className: "pp-hub-admin-page-header__logo"
  }), /*#__PURE__*/React.createElement("span", {
    className: "pp-hub-admin-page-header__logo-text"
  }, LOGO_TEXT), /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-admin-page-header__content"
  }, children), showSupportLink && /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-admin-page-header__actions"
  }, /*#__PURE__*/React.createElement(_buttons_button__WEBPACK_IMPORTED_MODULE_1__["default"], {
    variant: "secondary",
    href: "admin.php?page=publishpress-hub-support",
    target: "_self",
    icon: "editor-help"
  }, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Get Support', 'publishpress-hub'))));
};

// Memoize the component to prevent unnecessary re-renders
const AdminPageHeader = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.memo)(AdminPageHeaderComponent);
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (AdminPageHeader);

/***/ },

/***/ "./resources/src/jsx/components/admin-page/index.jsx"
/*!***********************************************************!*\
  !*** ./resources/src/jsx/components/admin-page/index.jsx ***!
  \***********************************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AdminPageContainer: () => (/* reexport safe */ _container__WEBPACK_IMPORTED_MODULE_1__["default"]),
/* harmony export */   AdminPageHeader: () => (/* reexport safe */ _header__WEBPACK_IMPORTED_MODULE_2__["default"]),
/* harmony export */   AdminPageLayout: () => (/* reexport safe */ _layout__WEBPACK_IMPORTED_MODULE_0__["default"]),
/* harmony export */   Footer: () => (/* reexport safe */ _footer__WEBPACK_IMPORTED_MODULE_3__.Footer)
/* harmony export */ });
/* harmony import */ var _layout__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./layout */ "./resources/src/jsx/components/admin-page/layout.jsx");
/* harmony import */ var _container__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./container */ "./resources/src/jsx/components/admin-page/container.jsx");
/* harmony import */ var _header__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./header */ "./resources/src/jsx/components/admin-page/header.jsx");
/* harmony import */ var _footer__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./footer */ "./resources/src/jsx/components/admin-page/footer.jsx");
/**
 * Admin page.
 *
 * @package PublishPress\Hub\Presentation\Asset\src\jsx\components\admin-page
 * @author PublishPress
 * @copyright Copyright (c) 2026, PublishPress
 * @license GPL v2 or later
 * @since 1.0.0
 */






/***/ },

/***/ "./resources/src/jsx/components/admin-page/layout.jsx"
/*!************************************************************!*\
  !*** ./resources/src/jsx/components/admin-page/layout.jsx ***!
  \************************************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AdminPageLayout: () => (/* binding */ AdminPageLayout),
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _container__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./container */ "./resources/src/jsx/components/admin-page/container.jsx");
/* harmony import */ var _header__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./header */ "./resources/src/jsx/components/admin-page/header.jsx");
/**
 * Admin page layout.
 *
 * @package PublishPress\Hub\Presentation\Asset\src\jsx\components\admin-page\layout
 * @author PublishPress
 * @copyright Copyright (c) 2026, PublishPress
 * @license GPL v2 or later
 * @since 1.0.0
 */



const AdminPageLayout = ({
  title,
  logoUrl,
  children,
  titleChildren,
  showSupportLink
}) => {
  return /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-admin-page-layout"
  }, /*#__PURE__*/React.createElement(_header__WEBPACK_IMPORTED_MODULE_1__.AdminPageHeader, {
    logoUrl: logoUrl,
    showSupportLink: showSupportLink
  }), /*#__PURE__*/React.createElement(_container__WEBPACK_IMPORTED_MODULE_0__.AdminPageContainer, null, title && /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-admin-page-layout__title-container"
  }, /*#__PURE__*/React.createElement("h1", {
    className: "pp-hub-admin-page-layout__title"
  }, title), titleChildren && /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-admin-page-layout__title-children"
  }, titleChildren)), /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-admin-page-layout__content"
  }, children)));
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (AdminPageLayout);

/***/ },

/***/ "./resources/src/jsx/components/buttons/button.jsx"
/*!*********************************************************!*\
  !*** ./resources/src/jsx/components/buttons/button.jsx ***!
  \*********************************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Button: () => (/* binding */ Button),
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Button.
 *
 * @package PublishPress\Hub\Presentation\Asset\src\jsx\components\buttons
 * @author PublishPress
 * @copyright Copyright (c) 2026, PublishPress
 * @license GPL v2 or later
 * @since 1.0.0
 */



const DEFAULT_TARGET = '_blank';
const DEFAULT_REL = 'noopener noreferrer';
const ButtonComponent = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.forwardRef)(({
  variant,
  icon,
  onClick,
  href,
  target,
  rel,
  className,
  disabled,
  title,
  style,
  children,
  isFullWidth,
  isLoading,
  spinnerPosition = 'right',
  ...restProps
}, ref) => {
  const targetValue = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => {
    return target || (href ? DEFAULT_TARGET : undefined);
  }, [target, href]);
  const relValue = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => {
    return rel || (href ? DEFAULT_REL : undefined);
  }, [rel, href]);
  if (isLoading) {
    children = /*#__PURE__*/React.createElement("span", {
      className: "pp-hub-button-loading-content"
    }, spinnerPosition === 'left' && /*#__PURE__*/React.createElement(_wordpress_components__WEBPACK_IMPORTED_MODULE_0__.Spinner, {
      className: "pp-hub-button-spinner"
    }), /*#__PURE__*/React.createElement("span", null, children), spinnerPosition === 'right' && /*#__PURE__*/React.createElement(_wordpress_components__WEBPACK_IMPORTED_MODULE_0__.Spinner, {
      className: "pp-hub-button-spinner"
    }));
    disabled = true;
  }
  const buttonClassName = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => {
    let variantClassName = '';
    if (variant === 'highlight') {
      variantClassName = 'is-highlight';
    }
    if (variant === 'danger') {
      variantClassName = 'is-danger';
    }
    return `pp-hub-button ${variantClassName} ${className ? className : ''} ${isFullWidth ? 'is-full-width' : ''} ${spinnerPosition === 'left' ? 'is-link-left' : ''}`;
  }, [className, isFullWidth, variant, spinnerPosition]);
  return /*#__PURE__*/React.createElement(_wordpress_components__WEBPACK_IMPORTED_MODULE_0__.Button, _extends({
    ref: ref,
    variant: variant,
    icon: icon,
    onClick: onClick,
    href: href,
    target: targetValue,
    rel: relValue,
    className: buttonClassName,
    disabled: disabled || isLoading
    // Keep a loading button focusable so keyboard focus is not dropped to <body>
    // while the action runs or when a modal returns focus to it (WCAG 2.4.3).
    ,
    accessibleWhenDisabled: isLoading || undefined,
    "aria-busy": isLoading || undefined,
    title: title,
    style: style
  }, restProps), children);
});
ButtonComponent.displayName = 'Button';

// Memoize the component to prevent unnecessary re-renders
const Button = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.memo)(ButtonComponent);
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Button);

/***/ },

/***/ "./resources/src/jsx/components/pages/support-page.jsx"
/*!*************************************************************!*\
  !*** ./resources/src/jsx/components/pages/support-page.jsx ***!
  \*************************************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SupportPage: () => (/* binding */ SupportPage)
/* harmony export */ });
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _buttons_button__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../buttons/button */ "./resources/src/jsx/components/buttons/button.jsx");
/* harmony import */ var _wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @wordpress/api-fetch */ "@wordpress/api-fetch");
/* harmony import */ var _wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var _publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @publishpress-hub/i18n */ "@publishpress-hub/i18n");
/* harmony import */ var _publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var _admin_page__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../admin-page */ "./resources/src/jsx/components/admin-page/index.jsx");






const {
  logoUrl,
  buyUrl
} = window.ppHubSupportPageConfig || {};
const ticketsPath = '/publishpress-hub/v1/support/tickets';
const ticketsPerPage = 8;
const maxAttachmentFiles = 5;
const maxAttachmentBytes = 2 * 1024 * 1024;
const attachmentTypes = '.png,.jpg,.jpeg,.gif,.webp,.pdf,.txt';
const supportWriteKey = operation => 'pp-hub-support-write:' + window.location.pathname + ':' + operation;
const getSupportRequestId = operation => {
  const key = supportWriteKey(operation);
  const saved = window.sessionStorage.getItem(key);
  if (/^\d{10}-[a-f0-9-]{36}$/.test(saved || '')) {
    return saved;
  }
  const bytes = window.crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = bytes[6] & 0x0f | 0x40;
  bytes[8] = bytes[8] & 0x3f | 0x80;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  const requestId = [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
  const token = Math.floor(Date.now() / 1000) + '-' + requestId;
  window.sessionStorage.setItem(key, token);
  return token;
};
const attachmentHelp = () => (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('PNG, JPEG, GIF, WebP, PDF or TXT. Up to 5 files, 2 MB each.', 'publishpress-hub');
const TicketAttachments = ({
  id,
  attachments,
  setAttachments,
  disabled
}) => {
  const [attachmentError, setAttachmentError] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const helpId = id + '-help';
  const addAttachments = event => {
    const files = [...event.target.files];
    event.target.value = '';
    if (attachments.length + files.length > maxAttachmentFiles || files.some(file => !file.size || file.size > maxAttachmentBytes || !/\.(png|jpe?g|gif|webp|pdf|txt)$/i.test(file.name))) {
      setAttachmentError(attachmentHelp());
      return;
    }
    setAttachments([...attachments, ...files]);
    setAttachmentError('');
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-support__uploads"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: id
  }, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Attachments', 'publishpress-hub')), /*#__PURE__*/React.createElement("input", {
    id: id,
    type: "file",
    multiple: true,
    accept: attachmentTypes,
    disabled: disabled || attachments.length >= maxAttachmentFiles,
    "aria-describedby": helpId,
    onChange: addAttachments
  }), /*#__PURE__*/React.createElement("p", {
    id: helpId
  }, attachmentHelp(), ' ', (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Files are sent to support as supplied. Remove passwords, license keys, and other credentials before uploading.', 'publishpress-hub')), attachmentError && /*#__PURE__*/React.createElement("p", {
    role: "alert"
  }, attachmentError), attachments.length > 0 && /*#__PURE__*/React.createElement("ul", null, attachments.map((file, index) => /*#__PURE__*/React.createElement("li", {
    key: `${file.name}-${index}`
  }, /*#__PURE__*/React.createElement("span", null, file.name), /*#__PURE__*/React.createElement(_buttons_button__WEBPACK_IMPORTED_MODULE_2__["default"], {
    type: "button",
    variant: "secondary",
    disabled: disabled,
    "aria-label": (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.sprintf)(/* translators: %s: attachment file name. */
    (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Remove %s', 'publishpress-hub'), file.name),
    onClick: () => {
      setAttachments(attachments.filter((_, position) => position !== index));
      setAttachmentError('');
    }
  }, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Remove', 'publishpress-hub'))))));
};
const SupportLoading = ({
  label,
  className = ''
}) => /*#__PURE__*/React.createElement("div", {
  className: `pp-hub-support__loading ${className}`,
  role: "status"
}, /*#__PURE__*/React.createElement("span", {
  className: "pp-hub-support__loading-label"
}, label), /*#__PURE__*/React.createElement("div", {
  "aria-hidden": "true",
  className: "pp-hub-support__skeleton"
}, /*#__PURE__*/React.createElement("span", null), /*#__PURE__*/React.createElement("span", null), /*#__PURE__*/React.createElement("span", null), /*#__PURE__*/React.createElement("span", null), /*#__PURE__*/React.createElement("span", null)));
const formatMessageTime = value => new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short'
}).format(new Date(value));
const ticketEditorId = 'pp-hub-support-ticket-editor';
const replyEditorId = 'pp-hub-support-reply-editor';
const getEditorMessage = (id, fallback) => {
  const editor = window.tinymce?.get(id);
  return {
    message: editor?.getContent() ?? fallback,
    format: editor ? 'html' : 'text'
  };
};
const TicketEditor = ({
  id,
  label,
  help,
  value,
  onChange,
  disabled,
  focusOnMount = false
}) => {
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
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
        setup: editor => {
          editor.on('input change undo redo SetContent', () => onChange(editor.getContent()));
          if (focusOnMount) {
            editor.on('init', () => editor.focus());
          }
        }
      },
      quicktags: false,
      mediaButtons: false
    });
    return () => api.remove(id);
  }, [id, onChange, focusOnMount]);
  return /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-support__editor"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: id
  }, label), /*#__PURE__*/React.createElement("textarea", {
    id: id,
    defaultValue: value,
    onChange: event => onChange(event.target.value),
    "aria-describedby": help ? id + '-help' : undefined,
    rows: focusOnMount ? 5 : 8,
    disabled: disabled
  }), help && /*#__PURE__*/React.createElement("p", {
    id: id + '-help'
  }, help));
};
const TicketStatus = ({
  status,
  statusLabel,
  awaitingFirstReply
}) => {
  const state = awaitingFirstReply ? 'new' : status;
  const label = awaitingFirstReply ? (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('New', 'publishpress-hub') : statusLabel;
  return label && /*#__PURE__*/React.createElement("span", {
    className: `pp-hub-support__status pp-hub-support__status--${state || 'unknown'}`,
    title: awaitingFirstReply ? (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Awaiting first reply', 'publishpress-hub') : undefined
  }, label);
};
const siteDetailsPattern = /\n{2,}Site URL:[ \t]*([^\n]+)\n+Site admin email:[ \t]*([^\n]+)\n+Plugin family:[ \t]*([^\n]+)\n+Installed versions:[ \t]*([^\n]*)\n+License item ID:[ \t]*(\d+)\s*$/;
const ticketLabel = id => (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.sprintf)(/* translators: %s: ticket number. */
(0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Ticket #%s', 'publishpress-hub'), id);
const SupportPage = () => {
  const [support, setSupport] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(null);
  const [selectedId, setSelectedId] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [thread, setThread] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(null);
  const [ticketSummaries, setTicketSummaries] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)({});
  const [family, setFamily] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [subject, setSubject] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [message, setMessage] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [attachments, setAttachments] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [replyAttachments, setReplyAttachments] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [reply, setReply] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [busy, setBusy] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(true);
  const [isRefreshing, setIsRefreshing] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
  const [isTestingConnection, setIsTestingConnection] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
  const [isLoadingMore, setIsLoadingMore] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
  const [isSendingReply, setIsSendingReply] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
  const [notice, setNotice] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(null);
  const [isComposing, setIsComposing] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
  const [isReplying, setIsReplying] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
  const [visibleCount, setVisibleCount] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useState)(ticketsPerPage);
  const visibleIds = support && [...support.ids].sort((first, second) => {
    const firstActivity = Date.parse(ticketSummaries[first]?.updatedAt) || (support.activity?.[first] || 0) * 1000;
    const secondActivity = Date.parse(ticketSummaries[second]?.updatedAt) || (support.activity?.[second] || 0) * 1000;
    return secondActivity - firstActivity || second - first;
  }).slice(0, visibleCount);
  const rememberSummary = (id, ticket) => {
    const {
      subject,
      number,
      status,
      statusLabel,
      updatedAt,
      unread,
      awaitingFirstReply
    } = ticket;
    setSupport(current => current && {
      ...current,
      unread: {
        ...current.unread,
        [id]: unread || 0
      }
    });
    setTicketSummaries(summaries => ({
      ...summaries,
      [id]: {
        subject,
        number,
        status,
        statusLabel,
        updatedAt,
        awaitingFirstReply
      }
    }));
  };
  const showError = (error, placement) => setNotice({
    placement,
    status: 'error',
    message: error.message || (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('The support request failed. Please try again.', 'publishpress-hub')
  });
  const loadThread = async id => {
    if (selectedId !== String(id)) {
      setSelectedId(String(id));
      setThread(null);
      setIsReplying(false);
    }
    if (id) {
      const ticket = await _wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_3___default()({
        path: ticketsPath + '/' + id
      });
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
    const data = await _wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_3___default()({
      path: ticketsPath
    });
    setSupport(data);
    setTicketSummaries(data.tickets || {});
    setSelectedId('');
    setThread(null);
  });
  const showMoreTickets = async () => {
    if (!support.nextPage) {
      setVisibleCount(count => count + ticketsPerPage);
      return;
    }
    setIsLoadingMore(true);
    await runAction(async () => {
      const data = await _wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_3___default()({
        path: ticketsPath + '?page=' + support.nextPage
      });
      setTicketSummaries(current => ({
        ...current,
        ...data.tickets
      }));
      setSupport(current => ({
        ...current,
        nextPage: data.nextPage,
        activity: data.activity,
        unread: data.unread
      }));
      setVisibleCount(count => count + ticketsPerPage);
    });
    setIsLoadingMore(false);
  };
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    loadSupport();
  }, []);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (!support?.unread) {
      return;
    }
    const unread = Object.values(support.unread).reduce((total, count) => total + count, 0);
    for (const badge of document.querySelectorAll('[data-pp-hub-count="support"], [data-pp-hub-count="combined"]')) {
      const isCombined = badge.dataset.ppHubCount === 'combined';
      const count = isCombined ? unread + Number(badge.dataset.updates) : unread;
      const text = count.toLocaleString();
      const label = isCombined ? (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__._n)('%s Hub notification', '%s Hub notifications', count, 'publishpress-hub') : (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__._n)('%s unread support reply', '%s unread support replies', count, 'publishpress-hub');
      badge.firstElementChild.textContent = text;
      badge.lastElementChild.textContent = (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.sprintf)(label, text);
      badge.hidden = count === 0;
      badge.style.display = count === 0 ? 'none' : '';
    }
    const toolbar = document.getElementById('wp-admin-bar-pp-hub-unread-support');
    const toolbarLabel = toolbar?.querySelector('.pp-hub-toolbar-label');
    if (toolbarLabel) {
      toolbarLabel.textContent = (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.sprintf)(/* translators: %s: Number of unread support replies. */
      (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__._n)('%s unread support reply', '%s unread support replies', unread, 'publishpress-hub'), unread.toLocaleString());
      toolbar.classList.toggle('is-empty', unread === 0);
    }
  }, [support?.unread]);
  const submitSupportWrite = async (operation, path, body) => {
    body.append('request_id', getSupportRequestId(operation));
    try {
      const result = await _wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_3___default()({
        path,
        method: 'POST',
        body
      });
      window.sessionStorage.removeItem(supportWriteKey(operation));
      return result;
    } catch (error) {
      if (error?.code === 'support_write_expired') {
        window.sessionStorage.removeItem(supportWriteKey(operation));
      }
      throw error;
    }
  };
  const submitTicket = event => {
    event.preventDefault();
    runAction(async () => {
      const body = new FormData();
      body.append('family', family);
      body.append('subject', subject);
      const details = getEditorMessage(ticketEditorId, message);
      body.append('message', details.message);
      body.append('format', details.format);
      attachments.forEach(file => body.append('attachments[]', file));
      const result = await submitSupportWrite('ticket', ticketsPath, body);
      setSupport(previous => ({
        ...previous,
        ids: [result.id, ...previous.ids.filter(id => id !== result.id)],
        activity: {
          ...previous.activity,
          [result.id]: Date.now() / 1000
        }
      }));
      setIsComposing(false);
      setSubject('');
      setMessage('');
      setAttachments([]);
      setReply('');
      setNotice({
        status: 'success',
        message: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Support ticket sent.', 'publishpress-hub')
      });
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
  const submitReply = async event => {
    event.preventDefault();
    setIsSendingReply(true);
    await runAction(async () => {
      const details = getEditorMessage(replyEditorId, reply);
      const operation = 'reply-' + selectedId;
      const body = new FormData();
      body.append('message', details.message);
      body.append('format', details.format);
      replyAttachments.forEach(file => body.append('attachments[]', file));
      const result = await submitSupportWrite(operation, ticketsPath + '/' + selectedId + '/reply', body);
      setReply('');
      setReplyAttachments([]);
      setIsReplying(false);
      setNotice({
        status: 'success',
        message: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Reply sent.', 'publishpress-hub')
      });
      if (result.reply) {
        const sent = {
          ...result.reply,
          id: result.reply.id || 'sent-' + Date.now(),
          attachments: replyAttachments.map((file, index) => ({
            id: index,
            fileName: file.name
          }))
        };
        const updatedThread = {
          ...thread,
          status: 'active',
          statusLabel: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Open', 'publishpress-hub'),
          updatedAt: sent.createdAt,
          threads: [...(thread.threads || []), sent]
        };
        setThread(updatedThread);
        rememberSummary(selectedId, updatedThread);
      } else {
        await loadThread(selectedId);
      }
    }, 'reply');
    setIsSendingReply(false);
  };
  const selectThread = id => {
    setReply('');
    setReplyAttachments([]);
    runAction(() => loadThread(id));
  };
  const copyConnectionDetails = async details => {
    let copyFeedback;
    try {
      await navigator.clipboard.writeText(details);
      copyFeedback = (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Connection details copied.', 'publishpress-hub');
    } catch {
      copyFeedback = (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Copy the details manually from the text above.', 'publishpress-hub');
    }
    setNotice(current => current?.details === details ? {
      ...current,
      copyFeedback
    } : current);
  };
  const testConnection = async () => {
    setIsTestingConnection(true);
    await runAction(async () => {
      const result = await _wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_3___default()({
        path: '/publishpress-hub/v1/support/connection-test',
        method: 'POST',
        data: {
          family
        }
      });
      if (result.support === 'authorized') {
        setNotice({
          status: 'success',
          message: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Your site is connected to PublishPress Support. You can submit a ticket.', 'publishpress-hub')
        });
        return;
      }
      const messages = {
        no_stored_license: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Activate a PublishPress license on this site, then test the connection again.', 'publishpress-hub'),
        rate_limited: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Too many connection tests were run. Wait a few minutes and try again.', 'publishpress-hub'),
        transport_error: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Your site could not reach PublishPress Support. Try again in a few minutes.', 'publishpress-hub'),
        license_not_recognized: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('PublishPress Support could not verify the license used in this test.', 'publishpress-hub'),
        license_inactive: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('The license used in this test is inactive. Check its status and try again.', 'publishpress-hub'),
        site_inactive: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('The license used in this test is not active for this site.', 'publishpress-hub'),
        product_mismatch: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('PublishPress Support could not verify that this license covers the tested plugin.', 'publishpress-hub')
      };
      setNotice({
        status: 'warning',
        message: messages[result.edd === 'no_stored_license' ? result.edd : result.support] || (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('The connection test failed. Try again, or share the technical details with PublishPress Support.', 'publishpress-hub'),
        details: result.item_id ? JSON.stringify({
          site: result.site,
          item_id: result.item_id,
          edd: result.edd,
          support: result.support,
          http_status: result.http_status
        }, null, 2) : null
      });
    });
    setIsTestingConnection(false);
  };
  const firstMessage = thread?.threads?.[0];
  const siteDetails = firstMessage?.isCustomer ? firstMessage.body.match(siteDetailsPattern) : null;
  return /*#__PURE__*/React.createElement(_admin_page__WEBPACK_IMPORTED_MODULE_5__.AdminPageLayout, {
    showSupportLink: false,
    title: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Support', 'publishpress-hub'),
    logoUrl: logoUrl,
    titleChildren: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(_buttons_button__WEBPACK_IMPORTED_MODULE_2__["default"], {
      variant: "secondary",
      disabled: busy,
      isLoading: isTestingConnection,
      onClick: testConnection
    }, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Test Support Connection', 'publishpress-hub')), support?.licensed && /*#__PURE__*/React.createElement(_buttons_button__WEBPACK_IMPORTED_MODULE_2__["default"], {
      variant: isComposing ? 'secondary' : 'primary',
      disabled: busy,
      onClick: () => setIsComposing(!isComposing)
    }, isComposing ? (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Back to tickets', 'publishpress-hub') : (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('New ticket', 'publishpress-hub')))
  }, /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-support",
    "aria-busy": busy
  }, notice && !notice.placement && /*#__PURE__*/React.createElement(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Notice, {
    status: notice.status,
    onRemove: () => setNotice(null)
  }, notice.message, notice.details && /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Technical details', 'publishpress-hub')), /*#__PURE__*/React.createElement("pre", null, notice.details), /*#__PURE__*/React.createElement(_buttons_button__WEBPACK_IMPORTED_MODULE_2__["default"], {
    variant: "secondary",
    onClick: () => copyConnectionDetails(notice.details)
  }, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Copy technical details', 'publishpress-hub')), notice.copyFeedback && /*#__PURE__*/React.createElement("p", {
    role: "status"
  }, notice.copyFeedback))), /*#__PURE__*/React.createElement(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Card, {
    className: support?.licensed && !isComposing && support.ids.length ? 'pp-hub-support__card pp-hub-support__card--workspace' : 'pp-hub-support__card'
  }, /*#__PURE__*/React.createElement(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.CardBody, null, !support && busy && /*#__PURE__*/React.createElement(SupportLoading, {
    label: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Loading support tickets…', 'publishpress-hub')
  }), !support && !busy && /*#__PURE__*/React.createElement(_buttons_button__WEBPACK_IMPORTED_MODULE_2__["default"], {
    variant: "secondary",
    onClick: loadSupport
  }, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Try again', 'publishpress-hub')), support && !support.licensed && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-support__heading"
  }, /*#__PURE__*/React.createElement("h2", null, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Support tickets', 'publishpress-hub'))), /*#__PURE__*/React.createElement("p", null, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('You need a valid PublishPress license to use support tickets.', 'publishpress-hub')), /*#__PURE__*/React.createElement(_buttons_button__WEBPACK_IMPORTED_MODULE_2__["default"], {
    variant: "primary",
    href: buyUrl,
    target: "_blank",
    rel: "noopener noreferrer"
  }, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Buy a license', 'publishpress-hub'))), support?.licensed && /*#__PURE__*/React.createElement(React.Fragment, null, isComposing && /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-support__heading"
  }, /*#__PURE__*/React.createElement("h2", null, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('New support ticket', 'publishpress-hub'))), isComposing ? /*#__PURE__*/React.createElement("form", {
    className: "pp-hub-support__form",
    onSubmit: submitTicket
  }, /*#__PURE__*/React.createElement(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.SelectControl, {
    label: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Plugin', 'publishpress-hub'),
    value: family,
    onChange: setFamily,
    options: [{
      label: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Select a plugin', 'publishpress-hub'),
      value: ''
    }, ...support.families.map(({
      slug,
      name
    }) => ({
      value: slug,
      label: name
    }))],
    disabled: busy || !support.families.length,
    help: !support.families.length ? (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('No supported PublishPress plugins are installed on this site.', 'publishpress-hub') : undefined,
    __nextHasNoMarginBottom: true
  }), /*#__PURE__*/React.createElement(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.TextControl, {
    label: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Subject', 'publishpress-hub'),
    value: subject,
    onChange: setSubject,
    maxLength: 255,
    disabled: busy,
    __nextHasNoMarginBottom: true
  }), /*#__PURE__*/React.createElement(TicketEditor, {
    id: ticketEditorId,
    label: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Ticket details', 'publishpress-hub'),
    help: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Describe the issue and include any steps that help us reproduce it.', 'publishpress-hub'),
    value: message,
    onChange: setMessage,
    disabled: busy
  }), /*#__PURE__*/React.createElement(TicketAttachments, {
    id: "pp-hub-support-attachments",
    attachments: attachments,
    setAttachments: setAttachments,
    disabled: busy
  }), /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-support__actions"
  }, /*#__PURE__*/React.createElement(_buttons_button__WEBPACK_IMPORTED_MODULE_2__["default"], {
    type: "submit",
    variant: "primary",
    disabled: busy || !family || !subject.trim() || !message.trim(),
    isLoading: busy
  }, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Send ticket', 'publishpress-hub'))), notice?.placement === 'ticket' && /*#__PURE__*/React.createElement(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Notice, {
    status: "error",
    onRemove: () => setNotice(null)
  }, notice.message)) : /*#__PURE__*/React.createElement("div", {
    className: support.ids.length ? `pp-hub-support__workspace${siteDetails ? ' pp-hub-support__workspace--with-details' : ''}` : undefined
  }, support.ids.length === 0 ? /*#__PURE__*/React.createElement("p", {
    className: "pp-hub-support__empty"
  }, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('You have no support tickets for this site.', 'publishpress-hub')) : /*#__PURE__*/React.createElement("nav", {
    className: "pp-hub-support__history",
    "aria-label": (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Ticket history', 'publishpress-hub')
  }, /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-support__history-heading"
  }, /*#__PURE__*/React.createElement("h3", null, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Tickets', 'publishpress-hub')), /*#__PURE__*/React.createElement("span", {
    className: "pp-hub-support__history-count"
  }, support.ids.length)), /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-support__history-scroll"
  }, /*#__PURE__*/React.createElement("ul", null, visibleIds.map(id => {
    const summary = ticketSummaries[id];
    const selected = selectedId === String(id);
    const unread = support.unread?.[id] || 0;
    return /*#__PURE__*/React.createElement("li", {
      key: id
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      "aria-current": selected ? 'true' : undefined,
      disabled: busy,
      onClick: () => selectThread(id)
    }, /*#__PURE__*/React.createElement("span", {
      className: "pp-hub-support__ticket-title"
    }, /*#__PURE__*/React.createElement("strong", null, summary?.subject || ticketLabel(id)), unread > 0 && /*#__PURE__*/React.createElement("span", {
      className: "pp-hub-support__ticket-unread",
      "aria-label": (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.sprintf)(/* translators: %s: unread replies. */
      (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Unread replies: %s', 'publishpress-hub'), unread)
    }, unread)), summary && /*#__PURE__*/React.createElement("span", {
      className: "pp-hub-support__ticket-id"
    }, ticketLabel(summary.number || id)), summary && /*#__PURE__*/React.createElement("span", {
      className: "pp-hub-support__history-meta"
    }, /*#__PURE__*/React.createElement(TicketStatus, summary), summary.updatedAt && /*#__PURE__*/React.createElement("time", {
      dateTime: summary.updatedAt,
      title: formatMessageTime(summary.updatedAt)
    }, new Date(summary.updatedAt).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric'
    })))));
  })), !support.nextPage && support.ids.some(id => !ticketSummaries[id]?.subject) && /*#__PURE__*/React.createElement("p", {
    className: "pp-hub-support__history-note",
    role: "status"
  }, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Some ticket titles could not be loaded. You can still select a ticket by number.', 'publishpress-hub')), (support.ids.length > visibleCount || support.nextPage) && /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-support__history-more"
  }, /*#__PURE__*/React.createElement(_buttons_button__WEBPACK_IMPORTED_MODULE_2__["default"], {
    variant: "secondary",
    icon: isLoadingMore ? undefined : 'arrow-down-alt2',
    disabled: busy,
    isLoading: isLoadingMore,
    onClick: showMoreTickets
  }, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Show more tickets', 'publishpress-hub'))))), !busy && !selectedId && support.ids.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-support__thread pp-hub-support__choose-ticket"
  }, /*#__PURE__*/React.createElement("h3", null, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Select a ticket', 'publishpress-hub')), /*#__PURE__*/React.createElement("p", null, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Choose a conversation to read its replies.', 'publishpress-hub'))), busy && !thread && support.ids.length > 0 && /*#__PURE__*/React.createElement(SupportLoading, {
    className: "pp-hub-support__thread",
    label: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Loading conversation…', 'publishpress-hub')
  }), !busy && !thread && selectedId && /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-support__thread"
  }, /*#__PURE__*/React.createElement(_buttons_button__WEBPACK_IMPORTED_MODULE_2__["default"], {
    variant: "secondary",
    onClick: () => runAction(() => loadThread(selectedId))
  }, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Try again', 'publishpress-hub'))), thread && /*#__PURE__*/React.createElement("section", {
    className: "pp-hub-support__thread",
    "aria-labelledby": "pp-hub-support-subject"
  }, /*#__PURE__*/React.createElement("header", {
    className: "pp-hub-support__thread-header"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", {
    id: "pp-hub-support-subject"
  }, thread.subject), /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-support__ticket-meta"
  }, /*#__PURE__*/React.createElement("span", {
    className: "pp-hub-support__ticket-number"
  }, ticketLabel(thread.number || thread.id)), /*#__PURE__*/React.createElement(TicketStatus, thread))), /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-support__actions"
  }, /*#__PURE__*/React.createElement(_buttons_button__WEBPACK_IMPORTED_MODULE_2__["default"], {
    variant: "secondary",
    disabled: busy,
    isLoading: isRefreshing,
    onClick: refreshThread
  }, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Refresh', 'publishpress-hub')), /*#__PURE__*/React.createElement(_buttons_button__WEBPACK_IMPORTED_MODULE_2__["default"], {
    variant: isReplying ? 'secondary' : 'primary',
    disabled: busy,
    "aria-expanded": isReplying,
    onClick: () => setIsReplying(!isReplying)
  }, isReplying ? (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Hide reply', 'publishpress-hub') : (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Reply', 'publishpress-hub')))), isReplying && /*#__PURE__*/React.createElement("form", {
    id: "pp-hub-support-reply",
    className: "pp-hub-support__form pp-hub-support__form--reply",
    onSubmit: submitReply
  }, /*#__PURE__*/React.createElement(TicketEditor, {
    id: replyEditorId,
    label: (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Reply', 'publishpress-hub'),
    value: reply,
    onChange: setReply,
    disabled: busy,
    focusOnMount: true
  }), /*#__PURE__*/React.createElement(TicketAttachments, {
    id: "pp-hub-support-reply-attachments",
    attachments: replyAttachments,
    setAttachments: setReplyAttachments,
    disabled: busy
  }), /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-support__actions"
  }, /*#__PURE__*/React.createElement(_buttons_button__WEBPACK_IMPORTED_MODULE_2__["default"], {
    type: "submit",
    variant: "primary",
    disabled: busy || !reply.trim(),
    isLoading: isSendingReply
  }, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Send reply', 'publishpress-hub'))), notice?.placement === 'reply' && /*#__PURE__*/React.createElement(_wordpress_components__WEBPACK_IMPORTED_MODULE_1__.Notice, {
    status: "error",
    onRemove: () => setNotice(null)
  }, notice.message)), /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-support__messages"
  }, [...(thread.threads || [])].reverse().map(({
    id,
    sender,
    isCustomer,
    body,
    formattedBody,
    createdAt,
    attachments
  }) => /*#__PURE__*/React.createElement("article", {
    key: id,
    className: isCustomer ? 'pp-hub-support__message' : 'pp-hub-support__message pp-hub-support__message--support'
  }, /*#__PURE__*/React.createElement("span", {
    className: "pp-hub-support__sender-mark",
    "aria-hidden": "true"
  }, sender.trim().slice(0, 1).toUpperCase()), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-support__message-header"
  }, /*#__PURE__*/React.createElement("strong", null, sender), createdAt && /*#__PURE__*/React.createElement("time", {
    dateTime: createdAt
  }, Number.isNaN(Date.parse(createdAt)) ? createdAt : formatMessageTime(createdAt))), formattedBody ? /*#__PURE__*/React.createElement("div", {
    className: "pp-hub-support__message-body pp-hub-support__formatted",
    dangerouslySetInnerHTML: {
      __html: formattedBody
    }
  }) : body && /*#__PURE__*/React.createElement("p", {
    className: "pp-hub-support__message-body"
  }, siteDetails && id === firstMessage.id ? body.slice(0, siteDetails.index) : body), (attachments || []).map(({
    id: attachmentId,
    fileUrl,
    fileName
  }) => /^https?:\/\//i.test(fileUrl) ? /*#__PURE__*/React.createElement("a", {
    className: "pp-hub-support__attachment",
    key: attachmentId,
    href: fileUrl,
    target: "_blank",
    rel: "noopener noreferrer"
  }, fileName, /*#__PURE__*/React.createElement("span", {
    className: "screen-reader-text"
  }, ' ', (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('(opens in a new tab)', 'publishpress-hub'))) : /*#__PURE__*/React.createElement("span", {
    className: "pp-hub-support__attachment",
    key: attachmentId
  }, fileName))))))), siteDetails && /*#__PURE__*/React.createElement("aside", {
    className: "pp-hub-support__details",
    "aria-labelledby": "pp-hub-support-site-details"
  }, /*#__PURE__*/React.createElement("h3", {
    id: "pp-hub-support-site-details"
  }, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Site information', 'publishpress-hub')), /*#__PURE__*/React.createElement("dl", null, /*#__PURE__*/React.createElement("dt", null, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Site URL', 'publishpress-hub')), /*#__PURE__*/React.createElement("dd", null, siteDetails[1]), /*#__PURE__*/React.createElement("dt", null, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Site admin email', 'publishpress-hub')), /*#__PURE__*/React.createElement("dd", null, siteDetails[2]), /*#__PURE__*/React.createElement("dt", null, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Plugin name', 'publishpress-hub')), /*#__PURE__*/React.createElement("dd", null, support.pluginNames?.[siteDetails[3].trim()] ?? siteDetails[3]), siteDetails[4] && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("dt", null, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('Installed versions', 'publishpress-hub')), /*#__PURE__*/React.createElement("dd", null, siteDetails[4])), /*#__PURE__*/React.createElement("dt", null, (0,_publishpress_hub_i18n__WEBPACK_IMPORTED_MODULE_4__.__)('License item ID', 'publishpress-hub')), /*#__PURE__*/React.createElement("dd", null, siteDetails[5])))))))));
};

/***/ },

/***/ "./resources/src/jsx/utils/themeController.js"
/*!****************************************************!*\
  !*** ./resources/src/jsx/utils/themeController.js ***!
  \****************************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ThemeController: () => (/* binding */ ThemeController),
/* harmony export */   getCurrentTheme: () => (/* binding */ getCurrentTheme),
/* harmony export */   onThemeChange: () => (/* binding */ onThemeChange),
/* harmony export */   setTheme: () => (/* binding */ setTheme),
/* harmony export */   themeController: () => (/* binding */ themeController),
/* harmony export */   toggleTheme: () => (/* binding */ toggleTheme)
/* harmony export */ });
/**
 * Theme Controller Utility
 * Manages theme switching, persistence, and system theme detection
 *
 * @package PublishPress\Hub\Presentation\Asset\src\jsx\utils
 * @author PublishPress
 * @copyright Copyright (c) 2025, PublishPress
 * @license GPL v2 or later
 * @since 1.0.0
 */

const THEME_STORAGE_KEY = 'pp-hub-theme';
const THEME_ATTRIBUTE = 'data-theme';
const DEFAULT_THEME = 'default';

class ThemeController {
    constructor() {
        this.themes = ['default', 'dark'];
        this.currentTheme = this.getStoredTheme() || DEFAULT_THEME;
        this.init();
    }

    /**
     * Initialize the theme controller
     */
    init() {
        this.applyTheme(this.currentTheme);
        this.setupSystemThemeListener();
        this.setupStorageListener();
    }

    /**
     * Get the stored theme from localStorage
     */
    getStoredTheme() {
        try {
            return localStorage.getItem(THEME_STORAGE_KEY);
        } catch (e) {
            console.warn('Unable to access localStorage for theme preference');
            return null;
        }
    }

    /**
     * Get the system theme preference
     */
    getSystemTheme() {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'default';
    }

    /**
     * Apply a theme to the document
     */
    applyTheme(themeName) {
        if (!this.themes.includes(themeName)) {
            console.warn(`Theme "${themeName}" is not supported. Using default theme.`);
            themeName = DEFAULT_THEME;
        }

        // Apply to document root
        document.documentElement.setAttribute(THEME_ATTRIBUTE, themeName);

        // Apply to the hub root container if it exists
        const hubRoot = document.querySelector('.pp-hub-root');
        if (hubRoot) {
            hubRoot.setAttribute(THEME_ATTRIBUTE, themeName);
        }
        const body = document.body;
        if (body) {
            body.setAttribute(THEME_ATTRIBUTE, themeName);
        }

        this.currentTheme = themeName;
        this.storeTheme(themeName);
        this.dispatchThemeChangeEvent(themeName);
    }

    /**
     * Store the theme preference
     */
    storeTheme(themeName) {
        try {
            localStorage.setItem(THEME_STORAGE_KEY, themeName);
        } catch (e) {
            console.warn('Unable to store theme preference');
        }
    }

    /**
     * Switch to a specific theme
     */
    setTheme(themeName) {
        this.applyTheme(themeName);
    }

    /**
     * Toggle between light and dark themes
     */
    toggleTheme() {
        const newTheme = this.currentTheme === 'dark' ? 'default' : 'dark';
        this.setTheme(newTheme);
    }

    /**
     * Get the current theme
     */
    getCurrentTheme() {
        return this.currentTheme;
    }

    /**
     * Get all available themes
     */
    getAvailableThemes() {
        return [...this.themes];
    }

    /**
     * Listen for system theme changes
     */
    setupSystemThemeListener() {
        // System theme listener is disabled to always use default theme as fallback
        // Users can manually switch themes if they prefer
    }

    /**
     * Listen for storage changes (for cross-tab synchronization)
     */
    setupStorageListener() {
        window.addEventListener('storage', (e) => {
            if (e.key === THEME_STORAGE_KEY && e.newValue) {
                this.applyTheme(e.newValue);
            }
        });
    }

    /**
     * Dispatch a custom event when theme changes
     */
    dispatchThemeChangeEvent(themeName) {
        const event = new CustomEvent('themechange', {
            detail: { theme: themeName, previousTheme: this.currentTheme }
        });
        document.dispatchEvent(event);
    }

    /**
     * Add a theme change listener
     */
    onThemeChange(callback) {
        document.addEventListener('themechange', callback);
    }

    /**
     * Remove a theme change listener
     */
    removeThemeChangeListener(callback) {
        document.removeEventListener('themechange', callback);
    }
}

// Create a singleton instance
const themeController = new ThemeController();

// Export convenience functions
const setTheme = (theme) => themeController.setTheme(theme);
const toggleTheme = () => themeController.toggleTheme();
const getCurrentTheme = () => themeController.getCurrentTheme();
const onThemeChange = (callback) => themeController.onThemeChange(callback);

// Auto-initialize if running in browser
if (typeof window !== 'undefined') {
    // Make it available globally for non-module scripts
    window.ppHubThemeController = themeController;
}


/***/ },

/***/ "@publishpress-hub/i18n"
/*!***************************************!*\
  !*** external "publishpressHub.i18n" ***!
  \***************************************/
(module) {

module.exports = publishpressHub.i18n;

/***/ },

/***/ "@wordpress/api-fetch"
/*!******************************!*\
  !*** external "wp.apiFetch" ***!
  \******************************/
(module) {

module.exports = wp.apiFetch;

/***/ },

/***/ "@wordpress/components"
/*!********************************!*\
  !*** external "wp.components" ***!
  \********************************/
(module) {

module.exports = wp.components;

/***/ },

/***/ "@wordpress/element"
/*!*****************************!*\
  !*** external "wp.element" ***!
  \*****************************/
(module) {

module.exports = wp.element;

/***/ },

/***/ "./node_modules/@wordpress/escape-html/build-module/escape-greater.mjs"
/*!*****************************************************************************!*\
  !*** ./node_modules/@wordpress/escape-html/build-module/escape-greater.mjs ***!
  \*****************************************************************************/
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ __unstableEscapeGreaterThan)
/* harmony export */ });
// packages/escape-html/src/escape-greater.ts
function __unstableEscapeGreaterThan(value) {
  return value.replace(/>/g, "&gt;");
}

//# sourceMappingURL=escape-greater.mjs.map


/***/ },

/***/ "./node_modules/@wordpress/escape-html/build-module/index.mjs"
/*!********************************************************************!*\
  !*** ./node_modules/@wordpress/escape-html/build-module/index.mjs ***!
  \********************************************************************/
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   escapeAmpersand: () => (/* binding */ escapeAmpersand),
/* harmony export */   escapeAttribute: () => (/* binding */ escapeAttribute),
/* harmony export */   escapeEditableHTML: () => (/* binding */ escapeEditableHTML),
/* harmony export */   escapeHTML: () => (/* binding */ escapeHTML),
/* harmony export */   escapeLessThan: () => (/* binding */ escapeLessThan),
/* harmony export */   escapeQuotationMark: () => (/* binding */ escapeQuotationMark),
/* harmony export */   isValidAttributeName: () => (/* binding */ isValidAttributeName)
/* harmony export */ });
/* harmony import */ var _escape_greater_mjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./escape-greater.mjs */ "./node_modules/@wordpress/escape-html/build-module/escape-greater.mjs");
// packages/escape-html/src/index.ts

var REGEXP_INVALID_ATTRIBUTE_NAME = /[\u007F-\u009F "'>/="\uFDD0-\uFDEF]/;
function escapeAmpersand(value) {
  return value.replace(/&(?!([a-z0-9]+|#[0-9]+|#x[a-f0-9]+);)/gi, "&amp;");
}
function escapeQuotationMark(value) {
  return value.replace(/"/g, "&quot;");
}
function escapeLessThan(value) {
  return value.replace(/</g, "&lt;");
}
function escapeAttribute(value) {
  return (0,_escape_greater_mjs__WEBPACK_IMPORTED_MODULE_0__["default"])(
    escapeLessThan(escapeQuotationMark(escapeAmpersand(value)))
  );
}
function escapeHTML(value) {
  return escapeLessThan(escapeAmpersand(value));
}
function escapeEditableHTML(value) {
  return escapeLessThan(value.replace(/&/g, "&amp;"));
}
function isValidAttributeName(name) {
  return !REGEXP_INVALID_ATTRIBUTE_NAME.test(name);
}

//# sourceMappingURL=index.mjs.map


/***/ }

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/
/******/ 		// Execute the module function
/******/ 		if (!(moduleId in __webpack_modules__)) {
/******/ 			delete __webpack_module_cache__[moduleId];
/******/ 			var e = new Error("Cannot find module '" + moduleId + "'");
/******/ 			e.code = 'MODULE_NOT_FOUND';
/******/ 			throw e;
/******/ 		}
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/
/************************************************************************/
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	(() => {
/******/ 		// getDefaultExport function for compatibility with non-harmony modules
/******/ 		__webpack_require__.n = (module) => {
/******/ 			var getter = module && module.__esModule ?
/******/ 				() => (module['default']) :
/******/ 				() => (module);
/******/ 			__webpack_require__.d(getter, { a: getter });
/******/ 			return getter;
/******/ 		};
/******/ 	})();
/******/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/
/************************************************************************/
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
/*!********************************************!*\
  !*** ./resources/src/jsx/support-page.jsx ***!
  \********************************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/api-fetch */ "@wordpress/api-fetch");
/* harmony import */ var _wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _components_pages_support_page__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./components/pages/support-page */ "./resources/src/jsx/components/pages/support-page.jsx");
/* harmony import */ var _utils_themeController__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./utils/themeController */ "./resources/src/jsx/utils/themeController.js");




const {
  apiNonce
} = window.ppHubSupportPageConfig || {};
const container = document.getElementById('publishpress-hub-support-page-container');
if (container) {
  if (apiNonce) {
    _wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_1___default().use(_wordpress_api_fetch__WEBPACK_IMPORTED_MODULE_1___default().createNonceMiddleware(apiNonce));
  }
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.createRoot)(container).render(/*#__PURE__*/React.createElement(_components_pages_support_page__WEBPACK_IMPORTED_MODULE_2__.SupportPage, null));
  (0,_utils_themeController__WEBPACK_IMPORTED_MODULE_3__.setTheme)((0,_utils_themeController__WEBPACK_IMPORTED_MODULE_3__.getCurrentTheme)());
}
})();

/******/ })()
;
//# sourceMappingURL=support-page.js.map