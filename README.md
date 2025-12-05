# Maven

**Build-time CSS framework with Master CSS syntax and design tokens integration**

[![npm version](https://img.shields.io/npm/v/maven)](https://www.npmjs.com/package/maven)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue)](https://www.typescriptlang.org/)

---

## Features

- ⚡ **Build-time CSS generation** - Zero runtime JavaScript, pure CSS output
- 🎨 **Flexible design tokens** - Choose between Open Props or Attuned Props
- 📝 **Expressive syntax** - Master CSS-inspired `property:value` utilities
- 🔥 **Vite plugin with HMR** - Fast development with instant CSS updates
- 🎯 **Production-ready** - 186 tests, strict TypeScript, comprehensive error handling
- 📦 **Tiny output** - Only generates CSS for classes you actually use
- 🎨 **Responsive & interactive** - States, breakpoints, selectors, and grouping
- 🛠️ **Fully configurable** - Custom tokens, breakpoints, and build options
- 🚀 **Framework auto-detection** - Automatically detects React, Vue, Svelte, and SvelteKit
- 🌓 **Dark mode support** - Attuned Props recursive colors with semantic light/dark themes

---

## Quick Start

### Installation

```bash
npm install maven
```

### Vite Setup (React Example)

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

```typescript
// src/main.tsx
import 'virtual:maven.css'; // Import generated CSS
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
```

### Start Using Utilities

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

      <button className="{bg:blue-6;text:white;p:2|4;rounded}:hover">
        Click Me
      </button>
    </div>
  );
}
```

---

## Syntax Overview

### Basic Utilities

```html
<!-- Colors (Open Props) -->
<div class="bg:blue-5 text:gray-12">Blue background, dark text</div>

<!-- Spacing -->
<div class="p:size-4 m:size-2">Padding and margin</div>

<!-- Typography -->
<h1 class="font:size-6 font:bold leading:3">Large bold heading</h1>

<!-- Layout -->
<div class="flex gap:size-4 justify-content:center">
  Centered flex items
</div>
```

### Multi-Value (Pipes)

```html
<!-- Shorthand values -->
<div class="p:4|8">        <!-- padding: 4px 8px -->
<div class="m:0|auto">     <!-- margin: 0 auto -->
<div class="border:1|solid|gray-5">  <!-- border: 1px solid var(--gray-5) -->
```

### State Modifiers

```html
<!-- Hover -->
<button class="bg:blue-6:hover text:white:hover">Hover me</button>

<!-- Focus -->
<input class="border:blue-6:focus outline:none:focus" />

<!-- Multiple states -->
<a class="text:blue-6:hover underline:hover">Hover link</a>
```

### Responsive Breakpoints

```html
<!-- Mobile-first responsive -->
<h1 class="font:size-3 font:size-4@md font:size-6@lg">
  Responsive heading
</h1>

<!-- Responsive grid -->
<div class="grid grid-cols:1 grid-cols:2@md grid-cols:4@lg gap:size-4">
  Grid items
</div>
```

### Grouped Syntax

```html
<!-- Group utilities with shared modifiers -->
<button class="{bg:blue-6;text:white;p:2|4;rounded}:hover">
  All styles apply on hover
</button>

<!-- Responsive groups -->
<div class="{font:size-4;p:size-6}@md">
  Both styles apply at md breakpoint
</div>
```

### Selectors

```html
<!-- Descendant selector -->
<article class="text:gray-9_p">
  <p>This text will be gray</p>
</article>

<!-- Child selector -->
<div class="text:blue>span">
  <span>Blue text</span>
  <div><span>Not blue</span></div>
</div>
```

---

## Open Props Auto-Mapping

Maven automatically maps utilities to [Open Props](https://open-props.style/) CSS variables:

| Input | Output |
|-------|--------|
| `bg:blue-5` | `background-color: var(--blue-5)` |
| `p:size-4` | `padding: var(--size-4)` |
| `font:size-3` | `font-size: var(--font-size-3)` |
| `shadow:2` | `box-shadow: var(--shadow-2)` |
| `rounded:2` | `border-radius: var(--radius-2)` |

**Smart Inference:**
```html
<!-- Context-aware mapping -->
<div class="p:4">          <!-- var(--size-4) for padding -->
<div class="font:3">       <!-- var(--font-size-3) for font-size -->
<div class="shadow:2">     <!-- var(--shadow-2) for box-shadow -->
<div class="bg:blue">      <!-- var(--blue-5) default shade -->
```

**Custom values still work:**
```html
<div class="bg:#ff0000">   <!-- background-color: #ff0000 -->
<div class="p:20px">       <!-- padding: 20px -->
<div class="w:100%">       <!-- width: 100% -->
```

---

## Documentation

### Comprehensive Guides

- **[Getting Started](./docs/GETTING_STARTED.md)** - Installation, setup for React/Vue/Svelte, examples
- **[Syntax Cheatsheet](./docs/SYNTAX_CHEATSHEET.md)** - Complete syntax reference with examples
- **[Configuration Guide](./docs/CONFIGURATION.md)** - All configuration options explained
- **[API Reference](./docs/API_REFERENCE.md)** - Programmatic API for custom integrations

### Quick Links

- [Open Props Tokens](./docs/SYNTAX_CHEATSHEET.md#open-props-integration) - 500+ design tokens
- [Property Shortcuts](./docs/SYNTAX_CHEATSHEET.md#property-shortcuts) - 100+ shorthand properties
- [Responsive Design](./docs/SYNTAX_CHEATSHEET.md#responsive-breakpoints) - Breakpoint usage
- [State Modifiers](./docs/SYNTAX_CHEATSHEET.md#state-modifiers) - Hover, focus, active, etc.
- [Grouped Syntax](./docs/SYNTAX_CHEATSHEET.md#grouped-syntax) - Advanced grouping patterns

---

## Configuration

### Basic Configuration

```typescript
// maven.config.ts
import { defineConfig } from 'maven';

export default defineConfig({
  content: ['./src/**/*.{ts,tsx}'],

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
});
```

### Advanced Configuration

```typescript
// maven.config.ts
import { defineConfig } from 'maven';

export default defineConfig({
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
    '!./src/**/*.test.tsx',
  ],

  openProps: {
    enabled: true,
    autoImport: true,
    customTokens: {
      // Map custom tokens to CSS variables
      brand: '--my-brand-color',
      accent: '--my-accent-color',
      success: '--green-6',
      error: '--red-6',
    },
  },

  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },

  layers: true,
  minify: process.env.NODE_ENV === 'production',
  sourcemap: process.env.NODE_ENV === 'development',

  cache: {
    enabled: true,
  },
});
```

### Attuned Props with Dark Mode

```typescript
// maven.config.ts
import { defineConfig } from 'maven';

export default defineConfig({
  content: ['./src/**/*.{ts,tsx}'],

  openProps: {
    enabled: true,
    autoImport: true,
    library: 'attuned-props',  // Use Attuned Props
    recursiveColors: true,      // Enable semantic dark/light colors
  },

  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
  },

  layers: true,
  minify: process.env.NODE_ENV === 'production',
});
```

**Attuned Props Benefits:**
- Semantic color scales (0-10) that flip in dark mode
- No manual dark mode selectors needed for base colors
- Compatible with recursive-colors module

See the [Configuration Guide](./docs/CONFIGURATION.md) for all options.

---

## Framework Support

### React + TypeScript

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

### Vue + TypeScript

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

### Svelte + TypeScript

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

### SvelteKit + TypeScript

```typescript
// vite.config.ts
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import maven from 'maven/vite';

export default defineConfig({
  plugins: [
    sveltekit(),
    maven(), // Auto-detects SvelteKit!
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

---

## Programmatic API

### Basic Usage

```typescript
import { CSSEngine } from 'maven';

const engine = new CSSEngine({
  content: ['./src/**/*.tsx'],
  openProps: {
    enabled: true,
  },
});

await engine.build();
const css = engine.getCSS();

console.log(css); // Generated CSS
```

### Parser & Generator

```typescript
import { parse, CSSGenerator } from 'maven';

// Parse a class name
const result = parse('bg:blue-5:hover@md');

if (result.success) {
  console.log(result.node);
  // {
  //   property: 'bg',
  //   values: ['blue-5'],
  //   states: ['hover'],
  //   breakpoints: ['md'],
  //   ...
  // }

  // Generate CSS
  const generator = new CSSGenerator();
  const rule = generator.generate(result.node);
  console.log(rule.raw);
  // @media (min-width: 768px) {
  //   .bg\:blue-5\:hover\@md:hover { background-color: var(--blue-5); }
  // }
}
```

See the [API Reference](./docs/API_REFERENCE.md) for complete documentation.

---

## Why Maven?

### vs Tailwind CSS

- **Build-time only** - No JIT runtime, pure static CSS
- **More readable syntax** - `bg:blue-5` instead of `bg-blue-500`
- **Open Props integration** - Professional design system included
- **Smaller learning curve** - Property names match CSS

### vs Master CSS

- **Build-time compilation** - No runtime JavaScript or MutationObserver
- **Simpler architecture** - Single package, easier to understand
- **Deep Open Props integration** - 500+ design tokens auto-mapped
- **Vite-first** - Optimized for modern build tools

### vs UnoCSS

- **Simpler syntax** - No preset configuration needed
- **Open Props by default** - Consistent design system out of the box
- **More opinionated** - Fewer decisions, faster setup

---

## Examples

### Landing Page

```tsx
export function Landing() {
  return (
    <div className="min-h:100vh bg:gray-1">
      <header className="bg:white shadow:1">
        <nav className="max-w:1280px mx:auto p:size-4 flex justify-content:space-between">
          <h1 className="font:size-4 font:bold text:gray-12">My App</h1>
          <button className="{bg:blue-6;text:white;p:2|4;rounded}:hover">
            Sign In
          </button>
        </nav>
      </header>

      <section className="max-w:1280px mx:auto p:size-8 text:center">
        <h2 className="font:size-8 font:bold text:gray-12 mb:size-4">
          Build Faster with Maven
        </h2>
        <p className="font:size-3 text:gray-9 mb:size-6">
          A build-time CSS framework combining Master CSS syntax
          with Open Props design tokens.
        </p>
      </section>
    </div>
  );
}
```

### Card Component

```tsx
function Card({ title, description }) {
  return (
    <div className="bg:white p:size-6 rounded:2 shadow:1 {shadow:3;transform:scale(1.02)}:hover">
      <h3 className="font:size-4 font:bold text:gray-12 mb:size-3">
        {title}
      </h3>
      <p className="text:gray-9 leading:3">
        {description}
      </p>
    </div>
  );
}
```

### Responsive Grid

```tsx
function Grid() {
  return (
    <div className="grid grid-cols:1 grid-cols:2@md grid-cols:4@lg gap:size-6">
      <Card title="Feature 1" description="Description..." />
      <Card title="Feature 2" description="Description..." />
      <Card title="Feature 3" description="Description..." />
      <Card title="Feature 4" description="Description..." />
    </div>
  );
}
```

More examples in the [Getting Started Guide](./docs/GETTING_STARTED.md).

---

## Performance

### Build-Time Benefits

- **Zero runtime** - No JavaScript in the browser
- **Static CSS** - Pure CSS files, cached by CDN
- **Tiny bundle** - Only CSS for classes you use
- **Fast builds** - Efficient scanning and caching

### Development

- **Instant HMR** - CSS updates without full reload
- **Incremental builds** - Only process changed files
- **Smart caching** - Parsed classes cached in memory

---

## Testing

Maven has comprehensive test coverage:

- **186 tests** across all modules
- **90% coverage target**
- Unit tests for parser, generator, extractor
- Integration tests for end-to-end workflows

```bash
npm test              # Run tests
npm run test:coverage # Generate coverage report
npm run test:ui       # Interactive test UI
```

---

## Development

### Setup

```bash
git clone https://github.com/KyleFontenot/maven.git
cd maven
npm install
```

### Scripts

```bash
npm run dev          # Build in watch mode
npm run build        # Production build
npm test             # Run tests
npm run typecheck    # TypeScript type checking
```

### Project Structure

```
maven/
├── src/
│   ├── parser/           # Tokenizer & parser
│   ├── generator/        # CSS generation
│   ├── extractor/        # File scanning & class extraction
│   ├── open-props/       # Open Props integration
│   ├── core/            # Engine orchestration
│   ├── vite/            # Vite plugin
│   └── config/          # Configuration schema
├── tests/               # Comprehensive test suite
├── docs/                # Documentation
└── package.json
```

---

## Roadmap

### Completed ✅

- [x] Core parser (tokenizer + AST)
- [x] CSS generator with layers
- [x] Open Props auto-mapping
- [x] File scanner & extractor
- [x] Vite plugin with HMR
- [x] Comprehensive testing (186 tests)
- [x] TypeScript support
- [x] Documentation

### Future Enhancements

- [ ] CLI tool for standalone builds
- [ ] Webpack plugin
- [ ] Next.js plugin
- [ ] VS Code extension (autocomplete)
- [ ] Playground website
- [ ] Dark mode utilities
- [ ] Animation utilities
- [ ] More Open Props tokens
- [ ] Performance benchmarks

---

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

### Guidelines

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Write tests for new functionality
4. Ensure tests pass (`npm test`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

---

## License

MIT © [Your Name]

---

## Acknowledgments

- **[Master CSS](https://github.com/master-co/css)** - Inspiration for syntax
- **[Open Props](https://open-props.style/)** - Professional design tokens
- **[Tailwind CSS](https://tailwindcss.com/)** - Utility-first CSS pioneering
- **[UnoCSS](https://unocss.dev/)** - Build-time CSS generation

---

## Links

- [Documentation](./docs/GETTING_STARTED.md)
- [Syntax Cheatsheet](./docs/SYNTAX_CHEATSHEET.md)
- [Configuration Guide](./docs/CONFIGURATION.md)
- [API Reference](./docs/API_REFERENCE.md)
- [GitHub Repository](https://github.com/KyleFontenot/maven)
- [npm Package](https://www.npmjs.com/package/maven)

---

**Built with ❤️ by the community**
