<h1 align="center">Input Clear with Dissolve</h1>

<p align="center">Interactive search input with smooth dissolve animations and a premium pure-black dark theme.</p>

<div align="center">

 [![HTML5](https://img.shields.io/badge/HTML5-orange?logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-blue?logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-yellow?logo=javascript&logoColor=222)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

</div>

## Features

- Smooth text dissolve animation
- Interactive clear button
- Glowing visual effects
- Pure-black dark UI
- Lightweight Vanilla JavaScript
- Responsive design
- Reduced-motion support

## Tech Stack

- HTML5
- CSS3
- JavaScript

## Project Setup

```bash
git clone <repository-url>
cd "Input clear with dissolve"
code .
```

Open `index.html` with the VS Code Live Server extension, or start a local server with Python:

```bash
python -m http.server 4173
```

Visit `http://localhost:4173`.

## Integration Guide

1. Copy the component markup from `index.html` into the page or container where the input should appear.
2. Add the styles from `style.css` to the existing website stylesheet.
3. Include `script.js` after the component markup:

```html
<script src="./script.js"></script>
```

4. Use a container-specific selector or wrap the component in a dedicated class to scope the existing `.card`, `.p13-*`, and `.btn-animate` selectors and avoid conflicts with other page styles.
5. Keep the original class names, markup structure, and clear button elements intact to preserve the dissolve, glow, and reset behavior.

## Customization

- Update `--stage-bg` for the page and card background.
- Update `--stage-surface` for the search input background.
- Update `--stage-fg` and `--stage-muted` for text and icon colors.
- Adjust `--p13-glow-opacity` to change the glow intensity.
- Adjust `--p13-clear-dur`, `--p13-text-out-dur`, and `--p13-text-in-dur` to customize animation durations.

```css
:root {
  --stage-bg: #000000;
  --stage-surface: #171717;
  --stage-fg: #ffffff;
  --stage-muted: #b8b8b8;
  --p13-glow-opacity: 0.42;
  --p13-clear-dur: 1000ms;
}
```

<div align="center">

<h2 align="center">Author</h2>

<p align="center"><strong>RAHUL DE</strong></p>

<h2 align="center">License</h2>

<p align="center"><a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License: MIT"></a></p>

<p align="center"><strong>Created with ❤️ by RAHUL DE</strong></p>

</div>