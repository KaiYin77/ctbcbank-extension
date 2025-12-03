# CTBC Mortgage Helper

A Chrome extension to help with CTBC Bank mortgage estimation by auto-filling forms and capturing screenshots.

## Features

- 💾 Save house information (city, district, address)
- 🔄 Auto-fill mortgage estimation forms
- 📸 Take screenshots of estimation results
- 📋 Copy screenshots to clipboard

## Installation

1. Install dependencies:
```bash
npm install
```

2. Build the extension:
```bash
npm run build
```

3. Load the extension in Chrome:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder from this project

## Development

Run in development mode with hot reload:
```bash
npm run dev
```

## Usage

1. Click the extension icon in Chrome toolbar
2. Fill in your house information (city, district, address)
3. Click "儲存房屋資訊" to save
4. Navigate to the CTBC mortgage estimation page
5. Click "自動填入表單" to auto-fill the form
6. After estimation is complete, click "截圖估價結果"
7. Click "複製截圖到剪貼簿" to copy the image

## Tech Stack

- React + TypeScript
- Vite + crxjs
- Tailwind CSS
- shadcn/ui components
- Chrome Extension Manifest V3
