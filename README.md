# Roast & Crumb

> **All-day coffee, generous breakfasts, and little sweet things.**

A fast, light-themed one-page web experience built for breakfast lovers who want to skip the cafe queue and order specialty coffee, hearty morning plates, and freshly baked sweet pastries online.

🔗 **Live Demo:** [https://yehya1gmal.github.io/roast-crumb/](https://yehya1gmal.github.io/roast-crumb/)

---

## ✨ Features

- **Streamlined Online Ordering:** Designed for quick browsing and ordering of all-day coffee, generous breakfasts, and pastries without waiting in line.
- **Forced Light Theme Protection:** Configured with `color-scheme: light only` and matching theme metadata so mobile dark mode never distorts the warm cafe palette.
- **Technical SEO & Structured Data:** Includes complete Open Graph tags, X/Twitter Card metadata, canonical URLs, and `Schema.org` (`WebSite` + `CafeOrCoffeeShop` with `OrderAction`) JSON-LD.
- **PWA-Ready Manifest:** Pre-configured `manifest.json` with high-resolution `.webp` app icons for seamless home-screen installation.

---

## 🎨 Brand Identity & Palette

| Role | Color Name | Hex |
| :--- | :--- | :--- |
| **Primary / Brand** | Espresso Roast | `#5a321e` |
| **Accent** | Golden Wheat | `#c69c5d` |
| **Surface / Text Light** | Warm Oat Cream | `#faf6f2` |

---

## 📁 Project Structure

```text
roast-crumb/
├── index.html                    # Main one-page application with full SEO & JSON-LD <head>
├── manifest.json                 # PWA web app manifest
├── README.md                     # Project documentation
└── assets/                       # Optimized .webp visual & brand assets
    ├── og-image.webp             # 1200×630 Open Graph / social preview card
    ├── favicon.webp              # 32×32 browser tab icon
    ├── apple-touch-icon.webp     # 180×180 iOS home-screen icon
    ├── icon-192.webp             # 192×192 PWA icon (any & maskable)
    ├── icon-512.webp             # 512×512 PWA icon (any & maskable)
    └── 1024.webp                 # 1024×1024 master square app icon
```

---

## 🚀 Deployment (GitHub Pages)

1. Push the repository files to the `main` branch of `yehya1gmal/roast-crumb`.
2. Ensure all image assets inside `./assets/` are exported in `.webp` format matching the exact filenames listed above.
3. Navigate to **Settings → Pages** in your GitHub repository.
4. Under **Build and deployment**, set **Source** to `Deploy from a branch`, select `main` and `/ (root)`, then click **Save**.
5. Your site will be live at `https://yehya1gmal.github.io/roast-crumb/`.

---

## 👤 Author

**Yehya Ahmed Mohamed Gamal Eldien**  
GitHub: [@yehya1gmal](https://github.com/yehya1gmal)