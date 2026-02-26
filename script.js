const canvas = document.getElementById('colorWheel');
const ctx = canvas.getContext('2d', { willReadFrequently: true });
const imageCanvas = document.getElementById('imageCanvas');
const imageCtx = imageCanvas.getContext('2d', { willReadFrequently: true });
const hexInput = document.getElementById('hexInput');
const selectedColor = document.getElementById('selectedColor');
const colorInfo = document.getElementById('colorInfo');
const pickerCursor = document.getElementById('pickerCursor');
const imagePickerCursor = document.getElementById('imagePickerCursor');
const copyBtn = document.getElementById('copyBtn');
const toast = document.getElementById('toast');
const imageInput = document.getElementById('imageInput');
const uploadArea = document.getElementById('uploadArea');
const imagePickerContainer = document.getElementById('imagePickerContainer');
const removeImageBtn = document.getElementById('removeImageBtn');

const centerX = canvas.width / 2;
const centerY = canvas.height / 2;
const radius = canvas.width / 2;

let currentTab = 'wheel';
let uploadedImage = null;

// Draw color wheel with better quality
function drawColorWheel() {
    const imageData = ctx.createImageData(canvas.width, canvas.height);
    const data = imageData.data;
    
    for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
            const dx = x - centerX;
            const dy = y - centerY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance <= radius) {
                let angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
                if (angle < 0) angle += 360;
                
                const saturation = (distance / radius) * 100;
                const rgb = hslToRgb(angle, saturation, 50);
                
                const index = (y * canvas.width + x) * 4;
                data[index] = rgb.r;
                data[index + 1] = rgb.g;
                data[index + 2] = rgb.b;
                data[index + 3] = 255;
            }
        }
    }
    
    ctx.putImageData(imageData, 0, 0);
}

// Get color from canvas position
function getColorFromPosition(x, y) {
    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance > radius) return null;
    
    let angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
    if (angle < 0) angle += 360;
    
    const saturation = (distance / radius) * 100;
    const lightness = 50;
    
    return hslToHex(angle, saturation, lightness);
}

// Update cursor position
function updateCursorPosition(x, y) {
    pickerCursor.style.left = x + 'px';
    pickerCursor.style.top = y + 'px';
}

// Get position from color
function getPositionFromColor(hex) {
    const rgb = hexToRgb(hex);
    if (!rgb) return null;
    
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const angle = (hsl.h - 90) * Math.PI / 180;
    const distance = (hsl.s / 100) * radius;
    
    const x = centerX + distance * Math.cos(angle);
    const y = centerY + distance * Math.sin(angle);
    
    return { x, y };
}

// Handle canvas interaction
let isDragging = false;

canvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    handleColorPick(e);
});

canvas.addEventListener('mousemove', (e) => {
    if (isDragging) handleColorPick(e);
});

canvas.addEventListener('mouseup', () => {
    isDragging = false;
});

canvas.addEventListener('mouseleave', () => {
    isDragging = false;
});

// Touch support
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    isDragging = true;
    const touch = e.touches[0];
    handleColorPick(touch);
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (isDragging) {
        const touch = e.touches[0];
        handleColorPick(touch);
    }
});

canvas.addEventListener('touchend', () => {
    isDragging = false;
});

function handleColorPick(e) {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || e.pageX) - rect.left;
    const y = (e.clientY || e.pageY) - rect.top;
    
    const color = getColorFromPosition(x, y);
    if (color) {
        hexInput.value = color.toUpperCase();
        updateColor(color);
        updateCursorPosition(x, y);
    }
}

// Convert hex to RGB
function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

// Convert RGB to HSL
function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
        h = s = 0;
    } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
            case g: h = ((b - r) / d + 2) / 6; break;
            case b: h = ((r - g) / d + 4) / 6; break;
        }
    }
    return { h: h * 360, s: s * 100, l: l * 100 };
}

// Convert HSL to RGB
function hslToRgb(h, s, l) {
    s /= 100; l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;

    if (h >= 0 && h < 60) { r = c; g = x; b = 0; }
    else if (h >= 60 && h < 120) { r = x; g = c; b = 0; }
    else if (h >= 120 && h < 180) { r = 0; g = c; b = x; }
    else if (h >= 180 && h < 240) { r = 0; g = x; b = c; }
    else if (h >= 240 && h < 300) { r = x; g = 0; b = c; }
    else if (h >= 300 && h < 360) { r = c; g = 0; b = x; }

    return {
        r: Math.round((r + m) * 255),
        g: Math.round((g + m) * 255),
        b: Math.round((b + m) * 255)
    };
}

// Convert HSL to hex
function hslToHex(h, s, l) {
    const rgb = hslToRgb(h, s, l);
    const toHex = (n) => {
        const hex = n.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    };
    return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

// Generate color schemes
function generateSchemes(hex) {
    const rgb = hexToRgb(hex);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    
    // Complementary (opposite on color wheel)
    const comp = hslToHex((hsl.h + 180) % 360, hsl.s, hsl.l);
    
    // Triadic (120 degrees apart)
    const tri1 = hslToHex((hsl.h + 120) % 360, hsl.s, hsl.l);
    const tri2 = hslToHex((hsl.h + 240) % 360, hsl.s, hsl.l);
    
    // Analogous (30 degrees apart)
    const ana1 = hslToHex((hsl.h - 30 + 360) % 360, hsl.s, hsl.l);
    const ana2 = hslToHex((hsl.h + 30) % 360, hsl.s, hsl.l);
    
    // Shades and tints
    const shades = [
        hslToHex(hsl.h, hsl.s, Math.max(10, hsl.l - 30)),
        hslToHex(hsl.h, hsl.s, Math.max(10, hsl.l - 15)),
        hex,
        hslToHex(hsl.h, hsl.s, Math.min(90, hsl.l + 15)),
        hslToHex(hsl.h, hsl.s, Math.min(90, hsl.l + 30))
    ];
    
    return {
        complementary: [hex, comp],
        triadic: [hex, tri1, tri2],
        analogous: [ana1, hex, ana2],
        shades: shades
    };
}

// Check if color is light or dark (improved contrast calculation)
function isLightColor(hex) {
    const rgb = hexToRgb(hex);
    // Use relative luminance formula (WCAG)
    const r = rgb.r / 255;
    const g = rgb.g / 255;
    const b = rgb.b / 255;
    
    const rLinear = r <= 0.03928 ? r / 12.92 : Math.pow((r + 0.055) / 1.055, 2.4);
    const gLinear = g <= 0.03928 ? g / 12.92 : Math.pow((g + 0.055) / 1.055, 2.4);
    const bLinear = b <= 0.03928 ? b / 12.92 : Math.pow((b + 0.055) / 1.055, 2.4);
    
    const luminance = 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;
    return luminance > 0.179;
}

// Update display
function updateColor(hex) {
    if (!/^#[0-9A-F]{6}$/i.test(hex)) return;
    
    const rgb = hexToRgb(hex);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    
    selectedColor.style.backgroundColor = hex;
    colorInfo.innerHTML = `
        <div><span>HEX</span><span>${hex.toUpperCase()}</span></div>
        <div><span>RGB</span><span>${rgb.r}, ${rgb.g}, ${rgb.b}</span></div>
        <div><span>HSL</span><span>${Math.round(hsl.h)}°, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%</span></div>
    `;
    
    const schemes = generateSchemes(hex);
    
    // Display schemes
    displayScheme('complementary', schemes.complementary);
    displayScheme('triadic', schemes.triadic);
    displayScheme('analogous', schemes.analogous);
    displayScheme('shades', schemes.shades);
    
    // Update cursor position if not dragging
    if (!isDragging) {
        const pos = getPositionFromColor(hex);
        if (pos) {
            updateCursorPosition(pos.x, pos.y);
        }
    }
}

function displayScheme(id, colors) {
    const container = document.getElementById(id);
    container.innerHTML = colors.map(color => {
        const isLight = isLightColor(color);
        const labelClass = isLight ? 'light-bg' : 'dark-bg';
        return `
            <div class="color-item" 
                 style="background-color: ${color}" 
                 onclick="selectColor('${color}')"
                 tabindex="0"
                 role="button"
                 aria-label="Select color ${color}"
                 onkeydown="if(event.key==='Enter'||event.key===' ')selectColor('${color}')">
                <span class="color-label ${labelClass}">${color.toUpperCase()}</span>
            </div>
        `;
    }).join('');
}

function selectColor(hex) {
    hexInput.value = hex.toUpperCase();
    updateColor(hex);
}

// Show toast notification
function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

// Copy to clipboard
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        showToast('Copied to clipboard!');
    } catch (err) {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        try {
            document.execCommand('copy');
            showToast('Copied to clipboard!');
        } catch (e) {
            showToast('Failed to copy');
        }
        document.body.removeChild(textarea);
    }
}

// Event listeners
hexInput.addEventListener('input', (e) => {
    let hex = e.target.value.trim();
    
    // Auto-add # if missing
    if (hex.length > 0 && hex[0] !== '#') {
        hex = '#' + hex;
        e.target.value = hex;
    }
    
    if (/^#[0-9A-F]{6}$/i.test(hex)) {
        updateColor(hex);
    }
});

hexInput.addEventListener('blur', (e) => {
    const hex = e.target.value.trim();
    if (!/^#[0-9A-F]{6}$/i.test(hex)) {
        // Reset to last valid color
        e.target.value = selectedColor.style.backgroundColor || '#3498DB';
    }
});

copyBtn.addEventListener('click', () => {
    copyToClipboard(hexInput.value);
});

// Keyboard navigation for color wheel
canvas.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        canvas.click();
    }
});

// Tab switching
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        currentTab = tab;
        
        // Update active states
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        
        btn.classList.add('active');
        document.getElementById(tab + 'Tab').classList.add('active');
    });
});

// Image upload handling
imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        loadImage(file);
    }
});

// Drag and drop
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('drag-over');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        loadImage(file);
    } else {
        showToast('Please upload an image file');
    }
});

// Load and display image
function loadImage(file) {
    if (file.size > 10 * 1024 * 1024) {
        showToast('Image too large. Max 10MB');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            uploadedImage = img;
            displayImage(img);
            uploadArea.style.display = 'none';
            imagePickerContainer.style.display = 'block';
        };
        img.onerror = () => {
            showToast('Failed to load image');
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// Display image on canvas
function displayImage(img) {
    const maxWidth = 500;
    const maxHeight = 400;
    let width = img.width;
    let height = img.height;
    
    // Scale down if needed
    if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width *= ratio;
        height *= ratio;
    }
    
    imageCanvas.width = width;
    imageCanvas.height = height;
    imageCtx.drawImage(img, 0, 0, width, height);
}

// Remove image
removeImageBtn.addEventListener('click', () => {
    uploadedImage = null;
    imageInput.value = '';
    uploadArea.style.display = 'flex';
    imagePickerContainer.style.display = 'none';
    imageCtx.clearRect(0, 0, imageCanvas.width, imageCanvas.height);
});

// Image color picking
let isImageDragging = false;

imageCanvas.addEventListener('mousedown', (e) => {
    isImageDragging = true;
    handleImageColorPick(e);
});

imageCanvas.addEventListener('mousemove', (e) => {
    if (isImageDragging) handleImageColorPick(e);
});

imageCanvas.addEventListener('mouseup', () => {
    isImageDragging = false;
});

imageCanvas.addEventListener('mouseleave', () => {
    isImageDragging = false;
});

// Touch support for image
imageCanvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    isImageDragging = true;
    const touch = e.touches[0];
    handleImageColorPick(touch);
});

imageCanvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (isImageDragging) {
        const touch = e.touches[0];
        handleImageColorPick(touch);
    }
});

imageCanvas.addEventListener('touchend', () => {
    isImageDragging = false;
});

function handleImageColorPick(e) {
    const rect = imageCanvas.getBoundingClientRect();
    const x = (e.clientX || e.pageX) - rect.left;
    const y = (e.clientY || e.pageY) - rect.top;
    
    // Scale coordinates to canvas size
    const scaleX = imageCanvas.width / rect.width;
    const scaleY = imageCanvas.height / rect.height;
    const canvasX = Math.floor(x * scaleX);
    const canvasY = Math.floor(y * scaleY);
    
    // Get pixel color
    const pixel = imageCtx.getImageData(canvasX, canvasY, 1, 1).data;
    const hex = rgbToHex(pixel[0], pixel[1], pixel[2]);
    
    hexInput.value = hex.toUpperCase();
    updateColor(hex);
    
    // Update cursor position
    imagePickerCursor.style.left = x + 'px';
    imagePickerCursor.style.top = y + 'px';
}

// RGB to hex helper
function rgbToHex(r, g, b) {
    const toHex = (n) => {
        const hex = n.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    };
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// Initialize
drawColorWheel();
updateColor('#3498db');
