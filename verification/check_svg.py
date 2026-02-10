from playwright.sync_api import sync_playwright

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()

        try:
            page.goto("http://localhost:3000")
            page.wait_for_load_state("networkidle")
            page.wait_for_timeout(2000)

            svg = page.locator("#container svg").first
            if svg.count() > 0:
                print(f"SVG found: {svg.get_attribute('id')}")
                print(f"ViewBox: {svg.get_attribute('viewBox')}")
                print(f"Width: {svg.get_attribute('width')}")
                print(f"Height: {svg.get_attribute('height')}")
                print(f"Style: {svg.get_attribute('style')}")
            else:
                print("No SVG found in #container")

        except Exception as e:
            print(f"Error: {e}")
        finally:
            browser.close()

if __name__ == "__main__":
    run()
