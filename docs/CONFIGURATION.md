# Configuration Guide

**Complete guide to configuring Maven for your project**

---

## Table of Contents

- [Configuration File](#configuration-file)
- [Core Options](#core-options)
- [Open Props Integration](#open-props-integration)
- [Breakpoints](#breakpoints)
- [Custom Tokens](#custom-tokens)
- [Build Options](#build-options)
- [Cache Configuration](#cache-configuration)
- [Vite Plugin Options](#vite-plugin-options)
- [Complete Examples](#complete-examples)
- [Environment-Specific Configs](#environment-specific-configs)

---

## Configuration File

### Creating a Config File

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

### TypeScript Support

For TypeScript projects with autocomplete and type checking:

```typescript
// maven.config.ts
import { defineConfig } from 'maven';

export default defineConfig({
  content: ['./src/**/*.{ts,tsx}'],

  openProps: {
    enabled: true,
    autoImport: true,
    customTokens: {
      brand: '--my-brand-color',
      accent: '--my-accent-color',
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
});
```

### ESM vs CommonJS

**ESM (Recommended):**
```javascript
// maven.config.js
export default {
  content: ['./src/**/*.tsx'],
};
```

**CommonJS:**
```javascript
// maven.config.cjs
module.exports = {
  content: ['./src/**/*.tsx'],
};
```

---

## Core Options

### `content` (required)

**Type:** `string[]`
**Default:** `[]`

Glob patterns for files to scan for class names.

```javascript
export default {
  // Single pattern
  content: ['./src/**/*.tsx'],

  // Multiple patterns
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
    './components/**/*.vue',
  ],

  // Exclude specific paths
  content: [
    './src/**/*.tsx',
    '!./src/**/*.test.tsx',
    '!./src/**/*.stories.tsx',
  ],
};
```

**Supported File Types:**
- HTML: `.html`
- JavaScript/TypeScript: `.js`, `.jsx`, `.ts`, `.tsx`
- Vue: `.vue`
- Svelte: `.svelte`

**Pattern Syntax:**
- `**` - Matches any directory depth
- `*` - Matches any characters except `/`
- `!` - Negation (exclude pattern)

### `output`

**Type:** `string` (optional)
**Default:** `undefined`

Output CSS file path (mainly for CLI usage).

```javascript
export default {
  output: './dist/styles.css',
};
```

**Note:** When using the Vite plugin, CSS is served via virtual module and this option is not needed.

### `root`

**Type:** `string` (optional)
**Default:** `process.cwd()`

Root directory for resolving paths.

```javascript
export default {
  root: __dirname,
  content: ['./src/**/*.tsx'],
};
```

### `isDev`

**Type:** `boolean`
**Default:** `false`

Development mode flag. Automatically set by the Vite plugin.

```javascript
export default {
  isDev: process.env.NODE_ENV === 'development',
};
```

---

## Design Tokens Integration

### `openProps.enabled`

**Type:** `boolean`
**Default:** `true`

Enable or disable design tokens integration (works with both open-props and attuned-props).

```javascript
export default {
  openProps: {
    enabled: true, // Auto-map bg:blue-5 → var(--blue-5)
  },
};
```

**When enabled:**
```html
<div class="bg:blue-5 p:size-4">
<!-- Generates: -->
<!-- background-color: var(--blue-5); -->
<!-- padding: var(--size-4); -->
```

**When disabled:**
```html
<div class="bg:blue-5 p:size-4">
<!-- Generates: -->
<!-- background-color: blue-5; (literal) -->
<!-- padding: size-4; (literal) -->
```

### `openProps.autoImport`

**Type:** `boolean`
**Default:** `true`

Automatically import design tokens CSS files in generated output.

```javascript
export default {
  openProps: {
    enabled: true,
    autoImport: true, // Adds @import statements
  },
};
```

**Generated CSS with `autoImport: true` (open-props):**
```css
@import "open-props/style";
@import "open-props/normalize";

@layer utilities {
  /* Your utilities */
}
```

**Generated CSS with `autoImport: false`:**
```css
@layer utilities {
  /* Your utilities only */
}
```

**When to disable:**
- You're importing design tokens separately in your app
- You want to cherry-pick specific modules
- You're using a custom CSS variables setup

### `openProps.library`

**Type:** `'open-props' | 'attuned-props'`
**Default:** `'open-props'`

Choose which design tokens library to use.

```javascript
export default {
  openProps: {
    enabled: true,
    library: 'attuned-props', // Use attuned-props instead of open-props
  },
};
```

**Available Libraries:**

- **`open-props`** (default): Uses Open Props design tokens (0-12 scale)
- **`attuned-props`**: Uses Attuned Props design tokens (0-10 scale)

**Token Differences:**

| Feature | Open Props | Attuned Props |
|---------|-----------|---------------|
| Color shades | 0-12 (13 shades) | 0-10 (11 shades) |
| Recursive colors | No | Yes (optional module) |
| Size tokens | 0-15 | 0-15 |
| Font sizes | 0-8 | 0-8 |

**Generated CSS with `library: 'attuned-props'`:**
```css
@import "attuned-props/style";
@import "attuned-props/normalize";

@layer utilities {
  /* Your utilities */
}
```

### `openProps.recursiveColors`

**Type:** `boolean`
**Default:** `false`

Enable Attuned Props recursive-colors module (only works when `library: 'attuned-props'`).

```javascript
export default {
  openProps: {
    enabled: true,
    library: 'attuned-props',
    recursiveColors: true, // Enable semantic dark/light mode colors
  },
};
```

**What is recursive-colors?**

The recursive-colors module provides semantic color palettes that automatically flip in dark mode:

- In light mode: `--gray-0` = darkest, `--gray-10` = lightest
- In dark mode: `--gray-0` = lightest, `--gray-10` = darkest

This means your color hierarchy stays semantically correct regardless of theme.

**Generated CSS with `recursiveColors: true`:**
```css
@import "attuned-props/style";
@import "attuned-props/normalize";
@import "attuned-props/colors-recursive";

@layer utilities {
  /* Your utilities */
}
```

**Example Usage:**
```html
<!-- These always maintain correct contrast -->
<div class="bg:gray-0 text:gray-10">
  Background and text flip appropriately in dark mode
</div>
```

**Note:** `recursiveColors` is ignored when using `library: 'open-props'`.

### `openProps.customTokens`

**Type:** `Record<string, string>` (optional)
**Default:** `undefined`

Define custom token aliases that map to CSS variables.

```javascript
export default {
  openProps: {
    enabled: true,
    customTokens: {
      // Map friendly names to CSS variables
      brand: '--my-brand-color',
      accent: '--my-accent-color',
      primary: '--color-primary',
      secondary: '--color-secondary',

      // Map to Open Props tokens
      success: '--green-6',
      error: '--red-6',
      warning: '--yellow-6',

      // Custom spacing
      'gutter': '--spacing-gutter',
      'container': '--size-container',
    },
  },
};
```

**Usage:**
```html
<!-- Use custom tokens -->
<div class="bg:brand text:accent">
  My Brand Colors
</div>

<!-- Generates: -->
<!-- background-color: var(--my-brand-color); -->
<!-- color: var(--my-accent-color); -->

<div class="p:gutter max-w:container">
  Container with gutter padding
</div>
```

**Advanced Custom Tokens:**
```javascript
export default {
  openProps: {
    customTokens: {
      // Semantic color system
      'text-primary': '--gray-12',
      'text-secondary': '--gray-9',
      'text-tertiary': '--gray-7',
      'bg-primary': '--gray-1',
      'bg-secondary': '--gray-2',
      'bg-tertiary': '--gray-3',

      // Spacing scale
      'space-xs': '--size-1',
      'space-sm': '--size-2',
      'space-md': '--size-4',
      'space-lg': '--size-6',
      'space-xl': '--size-8',

      // Border radius
      'rounded-sm': '--radius-2',
      'rounded-md': '--radius-3',
      'rounded-lg': '--radius-4',
    },
  },
};
```

---

## Breakpoints

### `breakpoints`

**Type:** `Record<string, string>`
**Default:**
```javascript
{
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
}
```

Define responsive breakpoints for your project.

### Custom Breakpoints

```javascript
export default {
  breakpoints: {
    // Mobile-first (default)
    xs: '480px',
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },
};
```

**Usage:**
```html
<div class="font:12 font:14@sm font:16@md font:20@lg">
  Responsive text
</div>

<!-- Generates: -->
<!--
.font\:12 { font-size: 12px; }

@media (min-width: 640px) {
  .font\:14\@sm { font-size: 14px; }
}

@media (min-width: 768px) {
  .font\:16\@md { font-size: 16px; }
}

@media (min-width: 1024px) {
  .font\:20\@lg { font-size: 20px; }
}
-->
```

### Semantic Breakpoints

```javascript
export default {
  breakpoints: {
    mobile: '480px',
    tablet: '768px',
    desktop: '1024px',
    wide: '1280px',
    ultrawide: '1920px',
  },
};
```

**Usage:**
```html
<div class="grid-cols:1 grid-cols:2@tablet grid-cols:4@desktop">
  Semantic responsive grid
</div>
```

### Content-Based Breakpoints

```javascript
export default {
  breakpoints: {
    // Based on content needs, not device sizes
    'compact': '400px',
    'comfortable': '800px',
    'spacious': '1200px',
  },
};
```

### Min/Max Width Breakpoints

Maven uses mobile-first (min-width) by default, but you can use max-width with the `<` operator:

```html
<!-- Mobile-first (min-width) -->
<div class="hidden hidden@md:block">
  Visible on md and up
</div>

<!-- Max-width using < operator -->
<div class="block hidden@<md">
  Hidden below md
</div>
```

---

## Custom Tokens

### `colors`

**Type:** `Record<string, string>` (optional)
**Default:** `undefined`

Define custom color aliases (alternative to `openProps.customTokens`).

```javascript
export default {
  colors: {
    brand: '#0066cc',
    accent: '#ff6600',
    success: '#00cc66',
    error: '#cc0000',
    warning: '#ffcc00',
    info: '#00ccff',
  },
};
```

**Note:** For CSS variable mapping, use `openProps.customTokens` instead. The `colors` option is for literal color values.

### `utilities`

**Type:** `Record<string, string>` (optional)
**Default:** `undefined`

Define custom utility shortcuts.

```javascript
export default {
  utilities: {
    // Custom property shortcuts
    'max-w': 'max-width',
    'min-w': 'min-width',
    'max-h': 'max-height',
    'min-h': 'min-height',

    // Value-implied utilities
    'center': 'text-align:center',
    'ellipsis': 'text-overflow:ellipsis',
  },
};
```

**Note:** Maven already includes 100+ built-in property shortcuts. This option is for adding project-specific ones.

---

## Build Options

### `layers`

**Type:** `boolean`
**Default:** `true`

Enable CSS `@layer` to control cascade ordering.

```javascript
export default {
  layers: true, // Wrap utilities in @layer
};
```

**With `layers: true`:**
```css
@layer utilities {
  .bg\:blue-5 { background-color: var(--blue-5); }
  .p\:size-4 { padding: var(--size-4); }
}
```

**With `layers: false`:**
```css
.bg\:blue-5 { background-color: var(--blue-5); }
.p\:size-4 { padding: var(--size-4); }
```

**Benefits of layers:**
- Better cascade control
- Easier to override with custom CSS
- Future-proof for CSS Cascade Layers spec

**When to disable:**
- Legacy browser support needed
- You're managing cascade manually
- Simpler CSS output preferred

### `minify`

**Type:** `boolean`
**Default:** `false`

Minify generated CSS output.

```javascript
export default {
  minify: process.env.NODE_ENV === 'production',
};
```

**Before minification:**
```css
@layer utilities {
  .bg\:blue-5 {
    background-color: var(--blue-5);
  }
  .p\:size-4 {
    padding: var(--size-4);
  }
}
```

**After minification:**
```css
@layer utilities{.bg\:blue-5{background-color:var(--blue-5)}.p\:size-4{padding:var(--size-4)}}
```

### `sourcemap`

**Type:** `boolean`
**Default:** `false`

Generate source maps for debugging.

```javascript
export default {
  sourcemap: process.env.NODE_ENV === 'development',
};
```

**Enables:**
- CSS debugging in DevTools
- Source location mapping
- Better developer experience

**Trade-offs:**
- Larger file size in development
- Slower build times

---

## Cache Configuration

### `cache.enabled`

**Type:** `boolean`
**Default:** `true`

Enable or disable build caching.

```javascript
export default {
  cache: {
    enabled: true, // Speeds up incremental builds
  },
};
```

**Benefits:**
- Faster rebuilds (only process changed files)
- Better development experience
- Reduced CPU usage

**When to disable:**
- Debugging cache issues
- CI/CD environments (fresh builds)
- Testing configuration changes

### `cache.directory`

**Type:** `string` (optional)
**Default:** `node_modules/.cache/maven`

Custom cache directory location.

```javascript
export default {
  cache: {
    enabled: true,
    directory: './.maven-cache',
  },
};
```

---

## Vite Plugin Options

### Framework Auto-Detection

Maven can automatically detect your framework (React, Vue, Svelte, SvelteKit) and use appropriate content patterns:

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import { sveltekit } from '@sveltejs/kit/vite';
import maven from 'maven/vite';

export default defineConfig({
  plugins: [
    sveltekit(),
    maven(), // Auto-detects SvelteKit and uses correct patterns!
  ],
});
```

**Supported Frameworks:**
- **React**: Uses `./index.html` and `./src/**/*.{ts,tsx,js,jsx}`
- **Vue**: Uses `./index.html` and `./src/**/*.{vue,ts,js}`
- **Svelte**: Uses `./index.html` and `./src/**/*.{svelte,ts,js}`
- **SvelteKit**: Uses `./src/**/*.{svelte,ts,js}` and `./src/app.html` (no index.html!)

**Benefits:**
- No need to manually configure content patterns
- Framework-specific validation and warnings
- Prevents common mistakes (e.g., using index.html in SvelteKit)

### Inline Configuration

Pass configuration directly to the Vite plugin:

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import maven from 'maven/vite';

export default defineConfig({
  plugins: [
    maven({
      content: ['./src/**/*.tsx'],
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
      minify: true,
    }),
  ],
});
```

### External Config File

Alternatively, use `maven.config.js`:

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import maven from 'maven/vite';

export default defineConfig({
  plugins: [
    maven(), // Automatically loads maven.config.js
  ],
});
```

### Priority

Inline configuration takes precedence over external config file:

```typescript
// maven.config.js
export default {
  content: ['./src/**/*.tsx'],
  minify: false,
};

// vite.config.ts
maven({
  minify: true, // This overrides the config file
})
```

---

## Complete Examples

### Minimal Setup

```javascript
// maven.config.js
export default {
  content: ['./src/**/*.tsx'],
};
```

### React + TypeScript

```typescript
// maven.config.ts
import { defineConfig } from 'maven';

export default defineConfig({
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],

  openProps: {
    enabled: true,
    autoImport: true,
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
});
```

### Vue + Custom Tokens

```javascript
// maven.config.js
export default {
  content: [
    './index.html',
    './src/**/*.{vue,js,ts}',
  ],

  openProps: {
    enabled: true,
    autoImport: true,
    customTokens: {
      // Brand colors
      'brand-primary': '--color-brand-primary',
      'brand-secondary': '--color-brand-secondary',
      'brand-accent': '--color-brand-accent',

      // Semantic colors
      'success': '--green-6',
      'error': '--red-6',
      'warning': '--yellow-6',
      'info': '--blue-6',

      // Spacing
      'gutter': '--size-4',
      'container': '--size-content-3',
    },
  },

  breakpoints: {
    mobile: '480px',
    tablet: '768px',
    desktop: '1024px',
    wide: '1280px',
  },
};
```

### Svelte + Monorepo

```javascript
// maven.config.js
export default {
  root: __dirname,

  content: [
    './src/**/*.{svelte,ts}',
    '../shared-components/**/*.svelte',
  ],

  openProps: {
    enabled: true,
    autoImport: false, // Import separately in main app
  },

  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
  },

  cache: {
    enabled: true,
    directory: './node_modules/.cache/maven',
  },

  layers: true,
  minify: true,
};
```

### SvelteKit (Auto-Detection)

**Simple setup using auto-detection:**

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

**Or with explicit configuration:**

```typescript
// vite.config.ts
export default defineConfig({
  plugins: [
    sveltekit(),
    maven({
      content: ['./src/**/*.{svelte,ts,js}'],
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
      minify: true,
    }),
  ],
});
```

**Important:**
- Don't include `./index.html` in content patterns (SvelteKit uses `src/app.html`)
- Import CSS in `+layout.svelte`, not `+layout.server.ts`

### Design System Setup

```typescript
// maven.config.ts
import { defineConfig } from 'maven';

export default defineConfig({
  content: ['./src/**/*.{ts,tsx}'],

  openProps: {
    enabled: true,
    autoImport: true,
    customTokens: {
      // Typography scale
      'text-xs': '--font-size-0',
      'text-sm': '--font-size-1',
      'text-base': '--font-size-2',
      'text-lg': '--font-size-3',
      'text-xl': '--font-size-4',
      'text-2xl': '--font-size-5',
      'text-3xl': '--font-size-6',
      'text-4xl': '--font-size-7',
      'text-5xl': '--font-size-8',

      // Color palette
      'primary': '--blue-6',
      'primary-light': '--blue-4',
      'primary-dark': '--blue-8',
      'secondary': '--purple-6',
      'secondary-light': '--purple-4',
      'secondary-dark': '--purple-8',

      // Neutral colors
      'text-primary': '--gray-12',
      'text-secondary': '--gray-9',
      'text-tertiary': '--gray-7',
      'bg-primary': '--gray-0',
      'bg-secondary': '--gray-1',
      'bg-tertiary': '--gray-2',
      'border': '--gray-5',

      // Spacing scale
      'space-0': '--size-0',
      'space-1': '--size-1',
      'space-2': '--size-2',
      'space-3': '--size-3',
      'space-4': '--size-4',
      'space-6': '--size-6',
      'space-8': '--size-8',
      'space-12': '--size-10',
      'space-16': '--size-12',

      // Component tokens
      'btn-padding': '--size-2 --size-4',
      'input-border': '--gray-5',
      'card-shadow': '--shadow-2',
    },
  },

  breakpoints: {
    xs: '480px',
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

### Attuned Props with Recursive Colors

```typescript
// maven.config.ts
import { defineConfig } from 'maven';

export default defineConfig({
  content: ['./src/**/*.{ts,tsx}'],

  openProps: {
    enabled: true,
    autoImport: true,
    library: 'attuned-props', // Use Attuned Props
    recursiveColors: true,     // Enable semantic dark/light mode colors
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

**Usage Example:**

```tsx
// Semantic colors that flip in dark mode
function Card() {
  return (
    <div className="bg:gray-0 text:gray-10 p:size-4 rounded:2 shadow:2">
      <h2 className="font:size-4 text:gray-10 mb:size-2">
        Card Title
      </h2>
      <p className="text:gray-8">
        Colors automatically adjust for light/dark mode
      </p>
      <button className="bg:blue-5 text:gray-0 p:2|4 rounded:2">
        Action
      </button>
    </div>
  );
}
```

**Benefits:**
- Semantic color scales (0-10) that maintain hierarchy in both themes
- No need for manual dark mode selectors for base colors
- Compatible with Attuned Props' recursive color system

### Multi-Framework Setup

```javascript
// maven.config.js
export default {
  content: [
    // HTML
    './src/**/*.html',

    // React/Preact
    './src/**/*.{jsx,tsx}',

    // Vue
    './src/**/*.vue',

    // Svelte
    './src/**/*.svelte',

    // Vanilla JS/TS
    './src/**/*.{js,ts}',
  ],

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

---

## Environment-Specific Configs

### Development vs Production

```typescript
// maven.config.ts
import { defineConfig } from 'maven';

const isProd = process.env.NODE_ENV === 'production';

export default defineConfig({
  content: ['./src/**/*.tsx'],

  openProps: {
    enabled: true,
    autoImport: true,
  },

  // Production optimizations
  minify: isProd,
  sourcemap: !isProd,

  cache: {
    enabled: !isProd, // Disable cache in production for fresh builds
  },

  layers: true,
});
```

### Multiple Environments

```typescript
// maven.config.ts
import { defineConfig } from 'maven';

const configs = {
  development: {
    minify: false,
    sourcemap: true,
    cache: { enabled: true },
  },

  staging: {
    minify: true,
    sourcemap: true,
    cache: { enabled: false },
  },

  production: {
    minify: true,
    sourcemap: false,
    cache: { enabled: false },
  },
};

const env = process.env.NODE_ENV || 'development';

export default defineConfig({
  content: ['./src/**/*.tsx'],

  openProps: {
    enabled: true,
    autoImport: true,
  },

  ...configs[env],
});
```

### Feature Flags

```typescript
// maven.config.ts
import { defineConfig } from 'maven';

export default defineConfig({
  content: ['./src/**/*.tsx'],

  openProps: {
    enabled: process.env.ENABLE_OPEN_PROPS !== 'false',
    autoImport: process.env.AUTO_IMPORT_OPEN_PROPS !== 'false',
  },

  layers: process.env.ENABLE_LAYERS !== 'false',
  minify: process.env.MINIFY === 'true',
  sourcemap: process.env.SOURCEMAP === 'true',
});
```

---

## Configuration Best Practices

### 1. Use TypeScript Config

```typescript
// maven.config.ts (TypeScript)
import { defineConfig } from 'maven';

export default defineConfig({
  // Get autocomplete and type checking
  content: ['./src/**/*.tsx'],
});
```

### 2. Extract Reusable Tokens

```typescript
// tokens.ts
export const brandTokens = {
  'brand-primary': '--color-brand-primary',
  'brand-secondary': '--color-brand-secondary',
  'brand-accent': '--color-brand-accent',
};

export const spacingTokens = {
  'gutter': '--size-4',
  'container': '--size-content-3',
};

// maven.config.ts
import { defineConfig } from 'maven';
import { brandTokens, spacingTokens } from './tokens';

export default defineConfig({
  content: ['./src/**/*.tsx'],
  openProps: {
    customTokens: {
      ...brandTokens,
      ...spacingTokens,
    },
  },
});
```

### 3. Environment-Aware Settings

```typescript
const isDev = process.env.NODE_ENV === 'development';
const isProd = process.env.NODE_ENV === 'production';

export default defineConfig({
  content: ['./src/**/*.tsx'],
  minify: isProd,
  sourcemap: isDev,
  cache: { enabled: isDev },
});
```

### 4. Document Custom Tokens

```typescript
export default defineConfig({
  openProps: {
    customTokens: {
      // Brand Colors
      // Usage: bg:brand, text:brand
      'brand': '--my-brand-color',

      // Semantic Colors
      // Usage: bg:success, text:error
      'success': '--green-6',
      'error': '--red-6',
    },
  },
});
```

### 5. Shared Config in Monorepos

```typescript
// packages/shared-config/maven.config.ts
import { defineConfig } from 'maven';

export const sharedConfig = defineConfig({
  openProps: {
    enabled: true,
    customTokens: {
      // Shared tokens across all packages
    },
  },
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
  },
});

// packages/app/maven.config.ts
import { defineConfig } from 'maven';
import { sharedConfig } from '@shared/config/maven.config';

export default defineConfig({
  ...sharedConfig,
  content: ['./src/**/*.tsx'], // App-specific content
});
```

---

## Troubleshooting

### Config Not Loading

**Problem:** Changes to config file not reflected in build.

**Solutions:**
1. Restart the dev server
2. Clear cache: `rm -rf node_modules/.cache/maven`
3. Check config file location (must be in project root)
4. Verify file name: `maven.config.js` or `maven.config.ts`

### Custom Tokens Not Working

**Problem:** `bg:brand` not mapping to custom token.

**Check:**
1. Token is defined in `openProps.customTokens`
2. Open Props is enabled: `openProps.enabled: true`
3. Token name doesn't conflict with built-in tokens

```typescript
export default defineConfig({
  openProps: {
    enabled: true, // Must be true
    customTokens: {
      'brand': '--my-brand-color', // Define token
    },
  },
});
```

### Breakpoints Not Working

**Problem:** Responsive utilities not generating media queries.

**Check:**
1. Breakpoint is defined in config
2. Syntax is correct: `font:20@md` (not `font:20-md`)
3. Breakpoint value has units: `'md': '768px'` (not `'md': 768`)

### Build Performance Issues

**Solutions:**
1. Enable caching:
   ```typescript
   cache: { enabled: true }
   ```

2. Reduce content patterns:
   ```typescript
   // Before
   content: ['./src/**/*'],

   // After (more specific)
   content: ['./src/**/*.{ts,tsx}']
   ```

3. Exclude test files:
   ```typescript
   content: [
     './src/**/*.tsx',
     '!./src/**/*.test.tsx',
   ]
   ```

---

## Next Steps

- **[API Reference](./API_REFERENCE.md)** - Programmatic API usage
- **[Open Props Integration](./OPEN_PROPS.md)** - Deep dive into design tokens
- **[Syntax Cheatsheet](./SYNTAX_CHEATSHEET.md)** - Complete syntax reference
- **[Getting Started](./GETTING_STARTED.md)** - Installation and setup

---

**Need help?** Check out the [GitHub Issues](https://github.com/your-username/maven/issues) or read the [API Reference](./API_REFERENCE.md).
