from playwright.sync_api import sync_playwright

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()

        try:
            page.goto("http://localhost:3000")
            page.wait_for_load_state("networkidle")
            # Wait a bit for rendering
            page.wait_for_timeout(2000)

            container = page.locator("#container")
            print(container.inner_html())
        except Exception as e:
            print(f"Error: {e}")
        finally:
            browser.close()

if __name__ == "__main__":
    run()
