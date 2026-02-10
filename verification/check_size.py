from playwright.sync_api import sync_playwright

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()

        try:
            page.goto("http://localhost:3000")
            page.wait_for_load_state("networkidle")
            page.wait_for_timeout(2000)

            container = page.locator("#container")
            box = container.bounding_box()
            print(f"Bounding box: {box}")

            # Check computed style
            height = container.evaluate("el => window.getComputedStyle(el).height")
            width = container.evaluate("el => window.getComputedStyle(el).width")
            print(f"Computed height: {height}")
            print(f"Computed width: {width}")

        except Exception as e:
            print(f"Error: {e}")
        finally:
            browser.close()

if __name__ == "__main__":
    run()
