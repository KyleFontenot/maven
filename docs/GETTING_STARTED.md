# Getting Started with Maven

**Build-time CSS framework with Master CSS syntax and Open Props integration**

---

## Table of Contents

- [Installation](#installation)
- [Quick Start](#quick-start)
- [Vite Setup](#vite-setup)
- [Basic Usage](#basic-usage)
- [Your First Page](#your-first-page)
- [Next Steps](#next-steps)

---

## Installation

Install Maven via npm:

```bash
npm install maven
```

Or with yarn:

```bash
yarn add maven
```

Or with pnpm:

```bash
pnpm add maven
```

---

## Quick Start

### 1. Install Maven

```bash
npm install maven
```

### 2. Create Configuration (Optional)

Create `maven.config.js` in your project root:

```javascript
// maven.config.js
export default {
  content: ['./src/**/*.{html,js,jsx,ts,tsx,vue,svelte}'],

  openProps: {
    enabled: true,
    autoImport: true,
  },

  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
  },
};
```

### 3. Add Vite Plugin

```javascript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import maven from 'maven/vite';

export default defineConfig({
  plugins: [
    react(),
    maven({
      content: ['./src/**/*.{ts,tsx,html}'],
    }),
  ],
});
```

### 4. Import in Your App

```typescript
// src/main.tsx
import 'virtual:maven.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
```

### 5. Start Using Utilities

```tsx
// src/App.tsx
export function App() {
  return (
    <div className="min-h:100vh bg:gray-1 p:size-4">
      <header className="bg:white shadow:2 rounded:2 p:size-6 mb:size-4">
        <h1 className="font:size-6 font:bold text:gray-12">
          Welcome to Maven!
        </h1>
      </header>

      <main>
        <div className="bg:white rounded:2 p:size-4 shadow:1">
          <p className="text:gray-9">
            Start building with Master CSS syntax and Open Props tokens.
          </p>
        </div>
      </main>
    </div>
  );
}
```

---

## Vite Setup

### React + TypeScript

**1. Create a new Vite project:**

```bash
npm create vite@latest my-app -- --template react-ts
cd my-app
```

**2. Install Maven:**

```bash
npm install maven
```

**3. Configure Vite:**

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import maven from 'maven/vite';

export default defineConfig({
  plugins: [
    react(),
    maven({
      content: ['./index.html', './src/**/*.{ts,tsx}'],
    }),
  ],
});
```

**4. Import CSS in entry file:**

```typescript
// src/main.tsx
import 'virtual:maven.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**5. Start development server:**

```bash
npm run dev
```

---

### Vue + TypeScript

**1. Create a new Vue project:**

```bash
npm create vite@latest my-app -- --template vue-ts
cd my-app
```

**2. Install Maven:**

```bash
npm install maven
```

**3. Configure Vite:**

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import maven from 'maven/vite';

export default defineConfig({
  plugins: [
    vue(),
    maven({
      content: ['./index.html', './src/**/*.{vue,ts}'],
    }),
  ],
});
```

**4. Import CSS in entry file:**

```typescript
// src/main.ts
import 'virtual:maven.css';
import { createApp } from 'vue';
import App from './App.vue';

createApp(App).mount('#app');
```

**5. Use in Vue components:**

```vue
<!-- src/App.vue -->
<template>
  <div class="min-h:100vh bg:gray-1 p:size-4">
    <header class="bg:white shadow:2 rounded:2 p:size-6">
      <h1 class="font:size-6 text:gray-12">Welcome to Maven!</h1>
    </header>
  </div>
</template>
```

---

### Svelte + TypeScript

**1. Create a new Svelte project:**

```bash
npm create vite@latest my-app -- --template svelte-ts
cd my-app
```

**2. Install Maven:**

```bash
npm install maven
```

**3. Configure Vite:**

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import maven from 'maven/vite';

export default defineConfig({
  plugins: [
    svelte(),
    maven({
      content: ['./index.html', './src/**/*.{svelte,ts}'],
    }),
  ],
});
```

**4. Import CSS in entry file:**

```typescript
// src/main.ts
import 'virtual:maven.css';
import App from './App.svelte';

const app = new App({
  target: document.getElementById('app')!,
});

export default app;
```

---

### SvelteKit + TypeScript

**1. Create a new SvelteKit project:**

```bash
npm create svelte@latest my-app
cd my-app
npm install
```

**2. Install Maven:**

```bash
npm install maven
```

**3. Configure Vite (with auto-detection):**

```typescript
// vite.config.ts
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import maven from 'maven/vite';

export default defineConfig({
  plugins: [
    sveltekit(),
    maven(), // Auto-detects SvelteKit and uses correct patterns!
  ],
});
```

Or specify patterns explicitly:

```typescript
// vite.config.ts
export default defineConfig({
  plugins: [
    sveltekit(),
    maven({
      content: ['./src/**/*.{svelte,ts,js}'],
      // Note: SvelteKit uses src/app.html, not index.html
    }),
  ],
});
```

**4. Import CSS in root layout:**

```svelte
<!-- src/routes/+layout.svelte -->
<script>
  import 'virtual:maven.css';
</script>

<slot />
```

**5. Use in your pages:**

```svelte
<!-- src/routes/+page.svelte -->
<div class="min-h:100vh bg:gray-1 p:size-4">
  <h1 class="font:size-6 font:bold text:gray-12">
    Welcome to SvelteKit + Maven!
  </h1>

  <button class="{bg:blue-6;text:white;p:2|4;rounded}:hover">
    Click Me
  </button>
</div>
```

**Important SvelteKit Notes:**

- Import CSS in `src/routes/+layout.svelte`, **not** in `+layout.server.ts`
- SvelteKit uses `src/app.html`, not `index.html` in the root
- Maven auto-detects SvelteKit and uses the correct file patterns
- The plugin must come **after** the `sveltekit()` plugin

---

## Basic Usage

### Simple Utilities

```html
<!-- Background colors with Open Props -->
<div class="bg:blue-5">Blue background</div>
<div class="bg:red-9">Dark red background</div>

<!-- Text colors -->
<p class="text:gray-12">Dark text</p>
<p class="text:blue-6">Blue text</p>

<!-- Spacing with Open Props tokens -->
<div class="p:size-4">Padding using size-4 token</div>
<div class="m:size-2">Margin using size-2 token</div>

<!-- Typography -->
<h1 class="font:size-6 font:bold">Large bold heading</h1>
<p class="font:size-2 leading:3">Body text</p>
```

### Responsive Design

```html
<!-- Mobile-first responsive text -->
<h1 class="font:size-3 font:size-4@md font:size-6@lg">
  Responsive Heading
</h1>

<!-- Responsive grid -->
<div class="grid grid-cols:1 grid-cols:2@md grid-cols:4@lg gap:size-4">
  <!-- Grid items -->
</div>

<!-- Responsive padding -->
<div class="p:size-2 p:size-4@md p:size-6@lg">
  More padding on larger screens
</div>
```

### Interactive States

```html
<!-- Hover effects -->
<button class="bg:blue-6:hover text:white:hover p:2|4">
  Hover Me
</button>

<!-- Focus states -->
<input class="border:gray-5 border:blue-6:focus outline:none:focus" />

<!-- Multiple states -->
<a class="text:blue-6:hover underline:hover">
  Hover Link
</a>
```

### Grouped Styles

```html
<!-- Group styles that share modifiers -->
<button class="{bg:blue-6;text:white;p:2|4;rounded}:hover">
  All styles apply on hover
</button>

<!-- Responsive groups -->
<div class="{font:size-4;p:size-6}@md">
  Both styles apply at md breakpoint
</div>

<!-- Complex combinations -->
<div class="{bg:blue-5;shadow:3;transform:scale(1.05)}:hover@lg">
  Hover effect on large screens
</div>
```

---

## Your First Page

Let's build a complete landing page:

```tsx
// src/pages/Landing.tsx
export function Landing() {
  return (
    <div className="min-h:100vh bg:gray-1">
      {/* Header */}
      <header className="bg:white shadow:1">
        <nav className="max-w:1280px mx:auto p:size-4 flex justify-content:space-between align-items:center">
          <h1 className="font:size-4 font:bold text:gray-12">
            My App
          </h1>
          <button className="{bg:blue-6;text:white;p:2|4;rounded}:hover">
            Sign In
          </button>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="max-w:1280px mx:auto p:size-8 text:center">
        <h2 className="font:size-8 font:bold text:gray-12 mb:size-4">
          Build Faster with Maven
        </h2>
        <p className="font:size-3 text:gray-9 mb:size-6 max-w:600px mx:auto">
          A build-time CSS framework combining Master CSS syntax with 500+ Open Props design tokens.
        </p>
        <div className="flex gap:size-4 justify-content:center">
          <button className="{bg:blue-6;text:white;p:3|6;rounded:2;font:size-2}:hover@md">
            Get Started
          </button>
          <button className="{bg:white;text:gray-12;p:3|6;rounded:2;border:1|solid|gray-5}:hover">
            Learn More
          </button>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w:1280px mx:auto p:size-8">
        <div className="grid grid-cols:1 grid-cols:2@md grid-cols:3@lg gap:size-6">
          {features.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ title, description }: { title: string; description: string }) {
  return (
    <div className="bg:white p:size-6 rounded:2 shadow:1 {shadow:3}:hover">
      <h3 className="font:size-4 font:bold text:gray-12 mb:size-3">
        {title}
      </h3>
      <p className="text:gray-9 leading:3">
        {description}
      </p>
    </div>
  );
}

const features = [
  {
    title: 'Master CSS Syntax',
    description: 'Expressive property:value syntax that\'s easy to read and write.',
  },
  {
    title: 'Open Props Integration',
    description: '500+ professional design tokens out of the box.',
  },
  {
    title: 'Build-Time Only',
    description: 'Zero runtime JavaScript. Pure CSS output.',
  },
];
```

---

## Next Steps

Now that you're up and running, explore more:

1. **[Syntax Cheatsheet](./SYNTAX_CHEATSHEET.md)** - Complete syntax reference
2. **[Configuration Guide](./CONFIGURATION.md)** - Customize Maven
3. **[Open Props Integration](./OPEN_PROPS.md)** - Deep dive into design tokens
4. **[API Reference](./API_REFERENCE.md)** - Programmatic API

---

## Common Questions

### Do I need to import CSS in every file?

No! Import `virtual:maven.css` once in your app entry point. The CSS is global.

### Can I use custom colors?

Yes! You can use hex codes, rgb(), or define custom tokens:

```javascript
// maven.config.js
export default {
  openProps: {
    customTokens: {
      'brand': '--my-brand-color',
      'accent': '--my-accent-color',
    },
  },
};
```

Then use: `bg:brand`, `text:accent`

### Does this work with SSR?

Yes! Maven generates static CSS at build time, so it works with any SSR framework (Next.js, Nuxt, SvelteKit, etc.).

### How do I use dark mode?

Use Open Props color tokens and CSS variables:

```html
<div class="bg:gray-1 dark:bg:gray-12">
  <!-- Automatically adapts based on @media (prefers-color-scheme: dark) -->
</div>
```

Or define your own dark mode utilities in your config.

---

## Troubleshooting

### CSS not updating in dev mode

Make sure:
1. The Vite plugin is properly configured
2. Your files match the `content` patterns
3. HMR is enabled in Vite

### Classes not being detected

Check that:
1. File extensions in `content` patterns include your file types
2. Class names use the correct syntax (no spaces inside utility)
3. Grouped syntax uses proper braces: `{prop:val}` not `{ prop:val }`

### Build errors

Ensure all peer dependencies are installed:
```bash
npm install vite
```

### SvelteKit-specific issues

**Page hangs or never loads:**
- Make sure you're NOT using `./index.html` in content patterns (SvelteKit uses `src/app.html`)
- Import CSS in `+layout.svelte`, not in `+layout.server.ts` or `+layout.server.js`
- Use `maven()` without arguments to auto-detect SvelteKit

**Correct setup:**
```typescript
// vite.config.ts
export default defineConfig({
  plugins: [
    sveltekit(),
    maven(), // Auto-detects and uses correct patterns
  ],
});
```

```svelte
<!-- src/routes/+layout.svelte -->
<script>
  import 'virtual:maven.css';
</script>

<slot />
```

**Warning about index.html:**
If you see warnings about `index.html` in a SvelteKit project, remove it from your content patterns:
```typescript
// Before (incorrect):
maven({
  content: ['./index.html', './src/**/*.{svelte,ts}'],
})

// After (correct):
maven({
  content: ['./src/**/*.{svelte,ts,js}'],
})

// Or just use auto-detection:
maven()
```

---

**Ready to dive deeper? Check out the [Syntax Cheatsheet](./SYNTAX_CHEATSHEET.md)!**
