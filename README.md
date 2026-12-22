# Image Manipulation

Simple image editor and color picker that runs entirely in the browser, built with Vue 3, Vuetify and the Canvas API

<https://cralfa.github.io/image-manipulation/>

## Features

* Flip horizontally, rotate by 180°, invert colors, and toggle grayscale
* Pick a color by hovering over or tapping the image (click to lock or unlock the color)
* Download the result as PNG

Images larger than about 590,000 pixels (768 × 768) are scaled down when loaded, so the downloaded image is smaller than the original.

## Prerequisites

* [Node.js](https://nodejs.org/) 20.19+ or 22.12+

## Run dev-server

```
$ npm ci
$ npm run dev
```

## Build

```
$ npm run build
$ npm run preview
```

Pushing to `master` deploys the site to GitHub Pages.
