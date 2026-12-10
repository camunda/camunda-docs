// Usage analytics for the Copy page menu. Kept free of React so it can be unit
// tested.
//
// Events go to the Google Tag Manager dataLayer, like the copy_command events
// on Build with Camunda. GTM loads only in production builds. Elsewhere the
// Osano plugin creates dataLayer as a plain array, so the push does nothing.
// Never put page content or URLs in an event: GA4 already records the page
// location.

const PAGE_OPTIONS_EVENT = "page_options";

/**
 * Stable version id for analytics. The unreleased docs are "next" rather than
 * their label (for example "8.11 (unreleased)"), so the value doesn't change
 * format between releases.
 *
 * @param {string} [versionName] docs plugin version name; "current" is next
 */
function docVersionId(versionName) {
  if (!versionName) return "";
  return versionName === "current" ? "next" : versionName;
}

/**
 * dataLayer payload for one Copy page menu action.
 *
 * @param {string} action stable id, for example "copy_page" or "open_claude"
 * @param {string} [docVersion] from docVersionId, for example "8.10" or "next"
 * @param {object} [extra] extra parameters, for example { outcome: "markdown" }
 */
function pageOptionsEvent(action, docVersion, extra = {}) {
  return {
    event: PAGE_OPTIONS_EVENT,
    action,
    doc_version: docVersion || "",
    ...extra,
  };
}

/**
 * Push a Copy page menu action to the dataLayer. Never throws, so tracking can
 * never break the menu.
 */
function trackPageOption(action, docVersion, extra) {
  try {
    if (typeof window === "undefined") return;
    window.dataLayer?.push(pageOptionsEvent(action, docVersion, extra));
  } catch {
    // Analytics must not affect the menu.
  }
}

module.exports = {
  PAGE_OPTIONS_EVENT,
  docVersionId,
  pageOptionsEvent,
  trackPageOption,
};
