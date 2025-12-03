import requests
import webbrowser
import os

server_url = "http://3.151.51.243:5000"
image_id = "Han"

try:
    response = requests.get(f"{server_url}/parking/image_page/{image_id}", timeout=5)
    
    if response.status_code == 200:
        html_file = f"{image_id}_image_page.html"
        with open(html_file, "w", encoding="utf-8") as f:
            f.write(response.text)
        print(f"HTML page saved as {html_file}")

        full_path = os.path.abspath(html_file)
        webbrowser.open(f"file://{full_path}")

    else:
        print(f"Failed to fetch HTML page. Status code: {response.status_code}")
        try:
            print(response.json())
        except Exception:
            print(response.text)

except Exception as e:
    print(f"Error: {e}")
