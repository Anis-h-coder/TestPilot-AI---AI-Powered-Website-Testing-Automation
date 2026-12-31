from playwright.sync_api import expect

TARGET = 'https://www.geeksforgeeks.org/'

def test_page_load(page):

    response = page.goto(TARGET, wait_until='domcontentloaded', timeout=30000)

    assert response is not None and response.status < 400, f'Unexpected response: {response.status if response else None}'

def test_page_title(page):

    page.goto(TARGET, wait_until='domcontentloaded', timeout=30000)

    assert page.title().strip(), 'Page title is empty'

def test_interactive_controls(page):

    page.goto(TARGET, wait_until='domcontentloaded', timeout=30000)

    controls=page.locator('button:visible, [role=button]:visible, input[type=submit]:visible')

    assert controls.count() > 0, 'No visible interactive controls found during inspection'

def test_navigation_links(page):

    page.goto(TARGET, wait_until='domcontentloaded', timeout=30000)

    links=page.locator('a[href]:visible')

    assert links.count() > 0, 'No visible links found during inspection'