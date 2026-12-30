[Steganography Tool.md](https://github.com/user-attachments/files/37013536/Steganography.Tool.md)
# Cryptography-tool# Steganography Tool

A browser-based tool for hiding secret messages inside images and extracting them later. All processing happens locally in the browser through the HTML Canvas API, so the selected images and messages are not uploaded to a server.

## Live demo

[Open the deployed Steganography Tool](https://isproject-89jennix.manus.space)

## Features

- Hide a text message inside an image.
- Download the resulting image as `hidden.png`.
- Extract a hidden message from a compatible image.
- Support UTF-8 text through the browser `TextEncoder` and `TextDecoder` APIs.
- Process files locally in the browser.

## How it works

The tool uses least-significant-bit steganography. It stores each message bit in the least significant bit of the image's red, green, or blue channel.

The first four bytes store the message length. The remaining bytes store the UTF-8 encoded message. The modified image is exported as a PNG so the hidden pixel data is preserved.

## Usage

### Hide a message

1. Open the live demo or run the project locally.
2. Select a cover image.
3. Enter a secret message.
4. Select **Hide Message**.
5. Download the generated `hidden.png` file.

### Read a hidden message

1. Select an image created by the tool.
2. Select **Read Message**.
3. The extracted message appears below the button.

## Run locally

The project is a static website and does not require a build step or package installation.

Start a local web server from the project directory:

```bash
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in a browser.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and user interface |
| `style.css` | Page styling |
| `script.js` | Message encoding, image processing, and extraction logic |
| `manus-routes.json` | Route declaration for managed hosting |

## Limitations

- The cover image must have enough pixels to store the message.
- The output should remain a PNG. JPEG compression can destroy hidden bits.
- The tool does not encrypt messages. Anyone with the image and this algorithm can attempt to extract the message.
- The tool is intended for learning and personal use, not for high-security communication.

## License

No license has been specified for this project yet.
