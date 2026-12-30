// Each secret character is stored as 8 bits.
// Each bit is hidden in the last bit of one colour value (Red, Green or Blue).
// The first 4 bytes store how long the message is.

// ---------- HIDE ----------
function hideMessage() {
  var coverFile = document.getElementById("coverFile").files[0];
  var message = document.getElementById("secretText").value;
  var status = document.getElementById("hideStatus");

  document.getElementById("downloadArea").innerHTML = "";

  if (!coverFile) {
    status.textContent = "Please choose a cover image.";
    return;
  }
  if (message === "") {
    status.textContent = "Please type a message.";
    return;
  }

  var img = new Image();
  img.onload = function () {
    // Draw the image on a canvas so we can read its pixels
    var canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    var ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);

    var imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    var pixels = imageData.data; // list of R, G, B, A values

    // Turn the message into a list of bits
    var bytes = new TextEncoder().encode(message);
    var length = bytes.length;

    // Store the length in 4 bytes, then the message
    var allBytes = [
      (length >> 24) & 255,
      (length >> 16) & 255,
      (length >> 8) & 255,
      length & 255
    ];
    for (var i = 0; i < bytes.length; i++) {
      allBytes.push(bytes[i]);
    }

    // Check that the image is big enough
    var maxBytes = Math.floor((img.width * img.height * 3) / 8);
    if (allBytes.length > maxBytes) {
      status.textContent = "Message is too long for this image. Use a bigger photo or a shorter message.";
      return;
    }

    // Hide each bit in the last bit of a colour value
    var bitNumber = 0;
    for (var b = 0; b < allBytes.length; b++) {
      for (var bit = 7; bit >= 0; bit--) {
        var value = (allBytes[b] >> bit) & 1;
        var pixelPosition = Math.floor(bitNumber / 3) * 4 + (bitNumber % 3);
        pixels[pixelPosition] = (pixels[pixelPosition] & 254) | value;
        bitNumber++;
      }
    }

    // Put the changed pixels back and create a downloadable PNG
    ctx.putImageData(imageData, 0, 0);
    canvas.toBlob(function (blob) {
      var url = URL.createObjectURL(blob);
      document.getElementById("downloadArea").innerHTML =
        '<a href="' + url + '" download="hidden.png">Download hidden.png</a>';
      status.textContent = "Message hidden successfully!";
    }, "image/png");
  };
  img.src = URL.createObjectURL(coverFile);
}

// ---------- READ ----------
function readMessage() {
  var file = document.getElementById("stegoFile").files[0];
  var status = document.getElementById("readStatus");
  var result = document.getElementById("result");

  result.textContent = "";

  if (!file) {
    status.textContent = "Please choose an image.";
    return;
  }

  var img = new Image();
  img.onload = function () {
    var canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    var ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);

    var pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

    // Read one byte (8 bits) starting at byte number 'start'
    function readByte(start) {
      var value = 0;
      for (var bit = 0; bit < 8; bit++) {
        var bitNumber = start * 8 + bit;
        var pixelPosition = Math.floor(bitNumber / 3) * 4 + (bitNumber % 3);
        value = (value << 1) | (pixels[pixelPosition] & 1);
      }
      return value;
    }

    // Read the length (first 4 bytes)
    var length =
      readByte(0) * 16777216 +
      readByte(1) * 65536 +
      readByte(2) * 256 +
      readByte(3);

    var maxBytes = Math.floor((img.width * img.height * 3) / 8);
    if (length <= 0 || length > maxBytes - 4) {
      status.textContent = "No hidden message found in this image.";
      return;
    }

    // Read the message bytes
    var bytes = new Uint8Array(length);
    for (var i = 0; i < length; i++) {
      bytes[i] = readByte(4 + i);
    }

    result.textContent = new TextDecoder().decode(bytes);
    status.textContent = "Hidden message found!";
  };
  img.src = URL.createObjectURL(file);
}
