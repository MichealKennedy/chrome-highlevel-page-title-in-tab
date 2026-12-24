import { browser, type ContentScriptContext } from '#imports';

/**
 * After the extension is reloaded, updated, disabled or removed, content scripts already in open
 * tabs keep running, but Chrome takes the extension APIs away from them: `browser.runtime` or its
 * `id` is gone, and most other API calls throw right away.
 */
function isExtensionGone(): boolean {
  return !browser.runtime?.id;
}

/**
 * Runs `cleanup` (removing an extension API listener) when the script is invalidated. Skipped
 * when the extension is gone: Chrome has already dropped the listener, and removing it throws.
 */
export function onInvalidatedRemove(ctx: ContentScriptContext, cleanup: () => void): void {
  ctx.onInvalidated(() => {
    if (!isExtensionGone()) cleanup();
  });
}

/** Sends a message without waiting for an answer. Does nothing when nobody can receive it. */
export function sendToExtension(message: unknown): void {
  // Checked first because sendMessage throws, instead of rejecting, when the extension is gone.
  if (isExtensionGone()) return;
  browser.runtime.sendMessage(message).catch(() => {});
}
