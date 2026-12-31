from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:

    browser = p.chromium.launch(headless=False)
    page = browser.new_page()

    page.goto("https://www.saucedemo.com/")

    page.locator("#user-name").fill("wrong_user")
    page.locator("#password").fill("wrong_password")

    page.locator("#login-button").click()

    error_message = page.locator(
        "[data-test='error']"
    )

    expect(error_message).to_be_visible()

    print("PASS: Invalid login was rejected!")

    print("Error:", error_message.inner_text())

    browser.close()