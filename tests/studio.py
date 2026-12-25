"""Run against a production build with python tests/studio.py (Playwright + Chromium)."""
import os
import time
from playwright.sync_api import sync_playwright, expect

base = os.getenv("DOLAB_URL", "http://127.0.0.1:3311")
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    for width in (360, 1280):
        page = browser.new_page(viewport={"width": width, "height": 800})
        page.set_default_timeout(5000)
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        start = time.monotonic()
        page.goto(base + "/")
        expect(page.get_by_text("Save on this device", exact=True)).to_be_enabled()
        if os.getenv("DOLAB_SCREENSHOTS"): page.screenshot(path=f"/tmp/dolab{width}{page.locator('html').get_attribute('lang')}.png", full_page=True)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.get_by_role("button", name="Bottoms", exact=True).click()
        page.get_by_role("button", name="Black", exact=True).click()
        page.get_by_text("Try 3 looks", exact=False).click()
        options = page.locator('button[aria-label^="Pick a combination"]')
        expect(options).to_have_count(3)
        options.nth(1).click()
        expect(page.locator("h2").first).to_contain_text("Black")
        print("Automated first edit and selection in seconds", round(time.monotonic() - start, 2))
        page.get_by_role("button", name="Top", exact=True).click()
        page.evaluate("""async () => {
          const blob = await (await fetch('/icons/icon-192.png')).blob();
          const data = new DataTransfer();
          data.items.add(new File([blob], 'shot.png', {type:'image/png'}));
          document.dispatchEvent(new ClipboardEvent('paste', {clipboardData:data}));
        }""")
        expect(page.locator("fieldset img")).to_have_count(1)
        page.get_by_role("button", name="Black", exact=True).click()
        expect(page.locator("fieldset img")).to_have_count(0)
        page.locator('input[type=file]').set_input_files("public/icons/icon-192.png")
        expect(page.locator("fieldset img")).to_have_count(1)
        page.get_by_text("Try 3 looks", exact=False).click()
        expect(options.locator("img")).to_have_count(3)
        options.first.click()
        page.get_by_text("Save on this device", exact=True).click()
        expect(page.locator("section img")).to_have_count(1)
        page.reload()
        page.get_by_role("button", name="Open look 1").click()
        expect(page.locator("fieldset img").first).to_be_visible()
        page.locator('button[lang=ar]').click()
        expect(page.locator("html")).to_have_attribute("dir", "rtl")
        expect(page.locator("h1")).to_have_text("هل تناسبني؟")
        if os.getenv("DOLAB_SCREENSHOTS"): page.screenshot(path=f"/tmp/dolab{width}{page.locator('html').get_attribute('lang')}.png", full_page=True)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.once("dialog", lambda dialog: dialog.accept())
        page.get_by_text("إزالة الإطلالة", exact=True).click()
        page.wait_for_selector("section", state="detached")
        page.reload()
        expect(page.locator("section")).to_have_count(0)
        expect(page.locator("fieldset button").last).to_be_enabled()
        page.evaluate("() => { Storage.prototype.setItem = () => { throw new Error('quota') } }")
        page.locator("fieldset button").last.click()
        expect(page.get_by_role("alert").filter(has_text="تعذر")).to_be_visible()
        expect(page.locator("section")).to_have_count(0)
        page.goto(base + "/wardrobe")
        expect(page).to_have_url(base + "/login")
        assert not errors, errors
        page.close()
        print(width, "passed")
    browser.close()
