from playwright.sync_api import sync_playwright

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()

        try:
            page.goto("http://localhost:3000")
            page.wait_for_load_state("networkidle")
            page.wait_for_timeout(2000)

            # Select the first node
            node = page.locator("#container svg .node").first
            if node.count() > 0:
                print(f"Node found: {node}")
                visibility = node.evaluate("el => window.getComputedStyle(el).visibility")
                display = node.evaluate("el => window.getComputedStyle(el).display")
                opacity = node.evaluate("el => window.getComputedStyle(el).opacity")
                fill = node.evaluate("el => window.getComputedStyle(el).fill")
                stroke = node.evaluate("el => window.getComputedStyle(el).stroke")

                print(f"Visibility: {visibility}")
                print(f"Display: {display}")
                print(f"Opacity: {opacity}")
                print(f"Fill: {fill}")
                print(f"Stroke: {stroke}")

                # Check bounding box of the node
                box = node.bounding_box()
                print(f"Node Bounding box: {box}")
            else:
                print("No node found")

        except Exception as e:
            print(f"Error: {e}")
        finally:
            browser.close()

if __name__ == "__main__":
    run()
