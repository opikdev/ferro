import { expect, test } from "@playwright/test";

import { launchApp, type LaunchedApp } from "./launch.ts";

let launched: LaunchedApp;
test.beforeEach(async () => {
  launched = await launchApp();
});
test.afterEach(async () => {
  await launched.dispose();
});

test("opens the built renderer from the app protocol", async () => {
  const page = await launched.app.firstWindow();
  await expect(page.locator("main[data-screen]")).toBeAttached();
  expect(page.url()).toBe("app://ferro/index.html");
});

test("keeps the renderer sandboxed", async () => {
  const page = await launched.app.firstWindow();
  await expect(page.locator("main[data-screen]")).toBeAttached();
  const reach = await page.evaluate(() => ({
    require: typeof Reflect.get(globalThis, "require"),
    process: typeof Reflect.get(globalThis, "process"),
    bridge: Object.keys(Reflect.get(globalThis, "ferro") ?? {}).toSorted(),
    // Electron's webview element exposes this; a disabled tag is a plain element.
    webview: "getWebContentsId" in document.createElement("webview"),
  }));
  expect(reach).toEqual({
    require: "undefined",
    process: "undefined",
    bridge: ["app", "daemon", "files", "window"],
    webview: false,
  });
  const csp = await page.evaluate(async () => {
    const response = await fetch(location.href);
    return response.headers.get("content-security-policy");
  });
  expect(csp).toContain("default-src 'self'");
});

test("leaves the design review tool out of the build", async () => {
  const page = await launched.app.firstWindow();
  await expect(page.locator("main[data-screen]")).toBeAttached();
  await page.keyboard.press("Meta+Shift+D");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
