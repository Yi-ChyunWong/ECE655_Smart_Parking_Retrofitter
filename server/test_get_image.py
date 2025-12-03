import requests

server_url = "http://3.151.51.243:5000"
image_id = "Han"  # replace with the ID of the image you uploaded

try:
    # Make GET request to download image
    response = requests.get(f"{server_url}/parking/image/{image_id}", timeout=5)

    if response.status_code == 200:
        # Save the image to a local file
        filename = f"{image_id}_downloaded.jpg"
        with open(filename, "wb") as f:
            f.write(response.content)
        print(f"Image saved as {filename}")
    else:
        print(f"Failed to download image. Status code: {response.status_code}")
        try:
            print(response.json())  # in case the server returned JSON error
        except Exception:
            print(response.text)

except Exception as e:
    print(f"Error while downloading image: {e}")
