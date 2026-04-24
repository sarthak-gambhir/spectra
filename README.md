# Spectra

A color design ecosystem of tools for creating, organizing, and sharing
harmonious color palettes. Write your own language of colors with real-time
generation, instant sharing, and keyboard-accessible workflows.

## Features

- **Random Palette Generation** – Generate beautiful, harmonious color palettes
  with a single click
- **Color Locking** – Lock specific colors while regenerating the rest to refine
  your palette
- **Drag-to-Reorder** – Rearrange colors by dragging or using Alt+Arrow keys
- **Add & Remove Colors** – Dynamically adjust your palette size (minimum 2
  colors)
- **URL Sharing** – Palettes are automatically saved in the URL—share a link and
  others see your exact palette
- **Copy to Clipboard** – Copy individual hex values or all colors at once with
  visual feedback
- **Smart Color Naming** – Real-time color names and descriptions from the
  color.pizza API
- **Keyboard Shortcuts** – Press Space to regenerate, use Alt+Arrow to move
  colors, full keyboard navigation
- **Accessibility First** – WCAG contrast detection, optimal black/white text
  contrast, ARIA labels, and complete keyboard support

## Installation

### Prerequisites

- [Node.js](https://nodejs.org/) (version 16 or higher)
- npm (comes bundled with Node.js)

### Setup

```bash
# Clone the repository (or navigate to the project directory)
cd spectra

# Install dependencies
npm install
```

## How to Run / Getting Started

### Development Server

Start the development server with hot module reloading:

```bash
npm run dev
```

Then open your browser to the URL displayed in the terminal (typically
`http://localhost:5173`).

### Building for Production

Compile TypeScript and create an optimized production build:

```bash
npm run build
```

The output will be in the `dist/` directory.

### Preview Production Build

Preview the production build locally before deploying:

```bash
npm run preview
```

### Code Quality

Run ESLint to check code quality and TypeScript compliance:

```bash
npm run lint
```

### Using Spectra

1. **Generate a Palette** – Press `Space` or click the Generate button to create
   a new palette
2. **Lock Colors** – Click the lock icon on any color to keep it when
   regenerating
3. **Rearrange** – Drag colors left or right to reorder them (or use
   Alt+Left/Right arrows)
4. **Add Colors** – Click the `+` between colors to insert a new one
5. **Remove Colors** – Click the `×` to remove a color (minimum 2 required)
6. **Copy Colors** – Click a hex value to copy it; click "Copy All" to copy the
   entire palette
7. **Share** – As you modify your palette, the URL updates automatically—share
   the link to share your palette

## License

This project is licensed under the **GNU Affero General Public License v3.0**
(19 November 2007).

You are free to use, modify, and distribute this software under the terms of the
AGPL-3.0 license. See the [LICENSE](LICENSE) file for the full text, or visit
<https://www.gnu.org/licenses/agpl-3.0.html> for details.

**In summary:** You may use this software freely, but if you modify and
distribute it (including hosting a modified version), you must also distribute
your modifications under the same AGPL-3.0 license.
