from playwright.sync_api import expect


BASE_URL = "https://www.saucedemo.com/"
USERNAME = "standard_user"
PASSWORD = "secret_sauce"


def login(page):
    """Log in with the standard SauceDemo test account."""
    page.goto(BASE_URL, wait_until="domcontentloaded")
    page.locator("#user-name").fill(USERNAME)
    page.locator("#password").fill(PASSWORD)
    page.locator("#login-button").click()
    expect(page).to_have_url(f"{BASE_URL}inventory.html")


def test_valid_login(page):
    """A valid user should reach the inventory page."""
    login(page)
    expect(page.locator(".title")).to_have_text("Products")
    expect(page.locator(".inventory_item").first).to_be_visible()


def test_invalid_login(page):
    """Invalid credentials should display an error message."""
    page.goto(BASE_URL, wait_until="domcontentloaded")
    page.locator("#user-name").fill("wrong_user")
    page.locator("#password").fill("wrong_password")
    page.locator("#login-button").click()

    expect(page.locator("[data-test='error']")).to_be_visible()
    expect(page.locator("[data-test='error']")).to_contain_text(
        "Username and password do not match"
    )


def test_products_are_displayed_after_login(page):
    """The inventory page should display products after login."""
    login(page)

    expect(page.locator(".inventory_item")).to_have_count(6)
    expect(page.get_by_text("Sauce Labs Backpack")).to_be_visible()


def test_add_product_to_cart(page):
    """A user should be able to add a product and see the cart badge."""
    login(page)

    page.locator("#add-to-cart-sauce-labs-backpack").click()

    expect(page.locator(".shopping_cart_badge")).to_have_text("1")

    page.locator(".shopping_cart_link").click()
    expect(page).to_have_url(f"{BASE_URL}cart.html")
    expect(page.get_by_text("Sauce Labs Backpack")).to_be_visible()


def test_logout(page):
    """A logged-in user should be able to log out."""
    login(page)

    page.locator("#react-burger-menu-btn").click()
    page.locator("#logout_sidebar_link").click()

    expect(page).to_have_url(BASE_URL)
    expect(page.locator("#login-button")).to_be_visible()
