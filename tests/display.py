"""Run with the same environment as studio.py and WebGL2 available."""
import os
from playwright.sync_api import sync_playwright, expect

base = os.getenv("DOLAB_URL", "http://127.0.0.1:3311")
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    for width, locale in [(360, "en"), (1280, "ar"), (360, "fallback")]:
        page = browser.new_page(viewport={"width": width, "height": 800})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        if locale == "fallback":
            page.add_init_script("HTMLCanvasElement.prototype.getContext = () => null")
        if locale == "ar":
            page.context.add_cookies([{"name": "dolab-locale", "value": "ar", "url": base}])
        page.goto(base + "/")
        title = "معاينة الألوان ثلاثية الأبعاد" if locale == "ar" else "3D colour preview"
        launch = page.get_by_role("button", name=title)
        expect(page.locator("fieldset button").last).to_be_enabled()
        expect(page.locator("canvas")).to_have_count(0)
        launch.click()
        dialog = page.get_by_role("dialog")
        expect(dialog).to_be_visible()
        if locale == "fallback":
            expect(dialog.get_by_role("status")).to_contain_text("unavailable")
        else:
            canvas = dialog.locator("canvas")
            expect(canvas).to_be_visible(timeout=10000)
            before = canvas.screenshot()
            if os.getenv("DOLAB_SCREENSHOTS"):
                page.screenshot(path=f"/tmp/model-{locale}.png")
            dialog.get_by_role("slider").press("Home")
            assert before != canvas.screenshot()
            if os.getenv("DOLAB_SCREENSHOTS"):
                canvas.screenshot(path=f"/tmp/back-{locale}.png")
                dialog.get_by_role("slider").evaluate("""slider => {
                    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(slider, "90");
                    slider.dispatchEvent(new Event("input", {bubbles:true}));
                }""")
                canvas.screenshot(path=f"/tmp/side-{locale}.png")
        page.keyboard.press("Escape")
        expect(dialog).to_have_count(0)
        if locale == "en":
            page.get_by_role("button", name="Red", exact=True).click()
            launch.click()
            expect(canvas).to_be_visible()
            assert before != canvas.screenshot()
            dialog.get_by_role("button", name="Close").click()
            page.locator('input[type=file]').set_input_files("public/icons/icon-192.png")
            expect(launch).to_have_count(0)
        assert not errors, errors
        page.close()
        print(width, locale, "passed")
    browser.close()
