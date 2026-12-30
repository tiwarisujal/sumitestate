"""Optional local smoke test. Run after npm run build and serving out/."""
from playwright.sync_api import sync_playwright
import sys
import os

base = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8765"
with sync_playwright() as p:
    browser = p.chromium.launch(**({"executable_path": os.environ["CHROMIUM_PATH"]} if os.environ.get("CHROMIUM_PATH") else {}))
    for width, height in [(1440, 900), (390, 844)]:
        page = browser.new_page(viewport={"width": width, "height": height})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(base, wait_until="domcontentloaded")
        page.locator(".home-hero").wait_for()
        assert page.locator(".home-hero").evaluate("(el) => Math.abs(el.getBoundingClientRect().height - innerHeight) < 5")
        page.get_by_role("button", name="Switch light or dark mode").click()
        assert page.locator("html").get_attribute("data-theme") == "dark"
        page.get_by_role("button", name="Switch light or dark mode").click()
        assert page.locator("html").get_attribute("data-theme") == "light"
        for route, heading in [
            ("projects", "Our projects"), ("property/1", "Overview"),
            ("about", "About"), ("journal", "The Sumit Journal"),
            ("article/0", "How to read a floor plan"), ("help", "Help"),
            ("contact", "Contact"), ("visit", "Plan your visit"),
            ("signin", "Sign In"), ("signup", "Create your account"),
            ("adminlogin", "Admin Login"), ("gallery", "Inside our homes"),
            ("amenities", "Amenities"),
        ]:
            page.goto(base + "/" + route, wait_until="domcontentloaded")
            page.get_by_role("heading", name=heading, exact=False).first.wait_for(timeout=5000)
        page.goto(base + "/signup")
        pw = page.locator('input[name="password"]')
        pw.wait_for()
        assert pw.get_attribute("type") == "password"
        page.get_by_role("button", name="Show password").click()
        assert pw.get_attribute("type") == "text"
        page.get_by_role("button", name="Hide password").click()
        assert pw.get_attribute("type") == "password"
        page.get_by_role("button", name="Open assistant").click()
        page.get_by_role("button", name="Property names and locations").click()
        assert "Lonavala" in page.locator(".chat-history").inner_text()
        assert not errors, errors
        print(f"PASS {width}x{height}: navigation, hero size, theme, password visibility, assistant")
        page.close()
    browser.close()
