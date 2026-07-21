const fs = require("fs");

function rgbToHsv(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, v = max;
    const d = max - min;
    s = max === 0 ? 0 : d / max;
    if (max === min) {
        h = 0; 
    } else {
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    return { h: h * 360, s: s * 100, v: v * 100 };
}

const inRange = (h, s, v, lower, upper) => {
    return h >= lower.h && h <= upper.h &&
        s >= lower.s && s <= upper.s &&
        v >= lower.v && v <= upper.v;
};

async function getCenterX(image, lowerColor, upperColor, name, minPixels = 50) {
    let sumX = 0;
    let count = 0;

    const { width, height, data } = image;
    const channels = Math.floor(data.length / (width * height));

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const idx = (y * width + x) * channels;
            const b = data[idx];
            const g = data[idx + 1];
            const r = data[idx + 2];
            
            const hsv = rgbToHsv(r, g, b);
            if (inRange(hsv.h, hsv.s, hsv.v, lowerColor, upperColor)) {
                sumX += x;
                count++;
            }
        }
    }

    if (count > minPixels) {
        // console.log(`[DEBUG] Found ${count} pixels for ${name}`);
        return sumX / count;
    } else {
        return null; // Insufficient pixels
    }
}

function saveHighlightedBMP(image, filename, lowerG, upperG, lowerY, upperY) {
    const width = image.width;
    const height = image.height;
    const data = Buffer.from(image.data); 
    const channels = Math.floor(data.length / (width * height));

    const rowSize = Math.floor((width * 3 + 3) / 4) * 4;
    const pixelArraySize = rowSize * height;
    const fileSize = 54 + pixelArraySize;

    const buffer = Buffer.alloc(fileSize);

    buffer.write('BM', 0);
    buffer.writeUInt32LE(fileSize, 2);
    buffer.writeUInt32LE(0, 6);
    buffer.writeUInt32LE(54, 10);

    buffer.writeUInt32LE(40, 14);
    buffer.writeInt32LE(width, 18);
    buffer.writeInt32LE(-height, 22); 
    buffer.writeUInt16LE(1, 26);
    buffer.writeUInt16LE(24, 28);
    buffer.writeUInt32LE(0, 30);
    buffer.writeUInt32LE(pixelArraySize, 34);
    buffer.writeInt32LE(2835, 38);
    buffer.writeInt32LE(2835, 42);
    buffer.writeUInt32LE(0, 46);
    buffer.writeUInt32LE(0, 50);

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const srcIdx = (y * width + x) * channels;

            let b = data[srcIdx];
            let g = data[srcIdx + 1];
            let r = data[srcIdx + 2];

            const hsv = rgbToHsv(r, g, b);

            if (inRange(hsv.h, hsv.s, hsv.v, lowerG, upperG)) {
                b = 255; g = 0; r = 0;
            }
            else if (inRange(hsv.h, hsv.s, hsv.v, lowerY, upperY)) {
                b = 0; g = 0; r = 255;
            }

            const destIdx = 54 + (y * rowSize) + (x * 3);
            buffer[destIdx] = b;
            buffer[destIdx + 1] = g;
            buffer[destIdx + 2] = r;
        }
    }

    fs.writeFileSync(filename, buffer);
}

function saveImageAsBMP(image, filename) {
    const width = image.width;
    const height = image.height;
    const data = image.data;
    const channels = Math.floor(data.length / (width * height));
    
    const rowSize = Math.floor((width * 3 + 3) / 4) * 4;
    const pixelArraySize = rowSize * height;
    const fileSize = 54 + pixelArraySize;

    const buffer = Buffer.alloc(fileSize);

    buffer.write('BM', 0); 
    buffer.writeUInt32LE(fileSize, 2);
    buffer.writeUInt32LE(0, 6); 
    buffer.writeUInt32LE(54, 10); 

    buffer.writeUInt32LE(40, 14); 
    buffer.writeInt32LE(width, 18); 
    buffer.writeInt32LE(-height, 22); 
    buffer.writeUInt16LE(1, 26); 
    buffer.writeUInt16LE(24, 28); 
    buffer.writeUInt32LE(0, 30); 
    buffer.writeUInt32LE(pixelArraySize, 34); 
    buffer.writeInt32LE(2835, 38); 
    buffer.writeInt32LE(2835, 42); 
    buffer.writeUInt32LE(0, 46); 
    buffer.writeUInt32LE(0, 50); 

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const srcIdx = (y * width + x) * channels;
            const destIdx = 54 + (y * rowSize) + (x * 3);
            buffer[destIdx] = data[srcIdx];     
            buffer[destIdx + 1] = data[srcIdx + 1]; 
            buffer[destIdx + 2] = data[srcIdx + 2]; 
        }
    }
    
    fs.writeFileSync(filename, buffer);
}

module.exports = {
    getCenterX,
    saveHighlightedBMP,
    saveImageAsBMP
};
