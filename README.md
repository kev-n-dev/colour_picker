# Color Picker

A professional, production-ready color picker web application with an interactive color wheel and automatic color scheme generation.

## Features

- **Interactive Color Wheel**: Click or drag to select colors from a visual HSL color wheel
- **Image Color Picker**: Upload an image and pick colors directly from it
  - Drag & drop or click to upload
  - Support for PNG, JPG, GIF (up to 10MB)
  - Click or drag on the image to extract colors
- **Multiple Color Schemes**: Automatically generates:
  - Complementary colors (opposite on the color wheel)
  - Triadic colors (evenly spaced at 120°)
  - Analogous colors (adjacent at 30°)
  - Shades & tints (lightness variations)
- **Color Format Display**: Shows HEX, RGB, and HSL values
- **Copy to Clipboard**: One-click copying of hex values
- **Touch Support**: Works on mobile and tablet devices
- **Keyboard Accessible**: Full keyboard navigation support
- **Responsive Design**: Adapts to all screen sizes
- **Modern UI**: Clean, polished interface with smooth animations

## Usage

### Color Wheel Mode
1. Open `index.html` in a web browser
2. Click or drag on the color wheel to select a color
3. Or enter a hex color code directly in the input field

### Image Mode
1. Click the "From Image" tab
2. Upload an image by clicking or dragging & dropping
3. Click or drag on the image to pick colors
4. Click the X button to remove the image and upload a new one

### General
- Click any generated color in the schemes to select it
- Use the copy button to copy the hex value to clipboard

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Accessibility

- ARIA labels for screen readers
- Keyboard navigation support
- Focus indicators
- Reduced motion support for users with motion sensitivity
- High contrast color labels

## Technical Details

- Pure HTML, CSS, and JavaScript (no dependencies)
- Canvas-based color wheel rendering
- HSL color space for accurate color calculations
- Optimized performance with efficient rendering

## Files

- `index.html` - Main HTML structure
- `style.css` - Styling and responsive design
- `script.js` - Color picker logic and interactions
- `README.md` - Documentation

## License

Free to use for personal and commercial projects.
