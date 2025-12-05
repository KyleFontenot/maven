# API Reference

**Complete API documentation for programmatic usage of Maven**

---

## Table of Contents

- [Overview](#overview)
- [Core API](#core-api)
  - [Maven](#maven)
  - [Configuration](#configuration)
- [Parser API](#parser-api)
  - [tokenize](#tokenize)
  - [parse](#parse)
  - [ClassNode](#classnode)
- [Generator API](#generator-api)
  - [CSSGenerator](#cssgenerator)
  - [PropertyResolver](#propertyresolver)
  - [Selector Builder](#selector-builder)
- [Extractor API](#extractor-api)
  - [FileScanner](#filescanner)
  - [ClassExtractor](#classextractor)
- [Open Props API](#open-props-api)
  - [OpenPropsMapper](#openpropsmapper)
  - [Token Utilities](#token-utilities)
- [Vite Plugin API](#vite-plugin-api)
- [TypeScript Types](#typescript-types)

---

## Overview

Maven provides both high-level and low-level APIs for integrating the framework into your build pipeline.

### Installation

```bash
npm install maven
```

### Basic Import

```typescript
import { Maven, defineConfig } from 'maven';
```

---

## Core API

### Maven

Main orchestrator class that coordinates scanning, extraction, parsing, and CSS generation.

#### Constructor

```typescript
new Maven(config?: Partial<Config>)
```

**Parameters:**
- `config` (optional): Partial configuration object

**Example:**
```typescript
import { Maven } from 'maven';

const engine = new Maven({
  content: ['./src/**/*.tsx'],
  openProps: {
    enabled: true,
    autoImport: true,
  },
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
  },
});
```

#### Methods

##### `build(): Promise<void>`

Scan all content files, extract class names, and generate CSS.

```typescript
await engine.build();
const css = engine.getCSS();
```

**Returns:** `Promise<void>`

**Side effects:** Updates internal CSS cache

**Example:**
```typescript
const engine = new Maven({
  content: ['./src/**/*.tsx'],
});

await engine.build();
console.log(engine.getCSS()); // Generated CSS string
```

##### `updateFile(filePath: string): Promise<void>`

Update CSS for a single changed file (incremental update).

```typescript
await engine.updateFile('./src/components/Button.tsx');
```

**Parameters:**
- `filePath`: Absolute path to the changed file

**Returns:** `Promise<void>`

**Use case:** HMR and file watching

**Example:**
```typescript
import { watch } from 'chokidar';

const watcher = watch('./src/**/*.tsx');

watcher.on('change', async (filePath) => {
  await engine.updateFile(filePath);
  const updatedCSS = engine.getCSS();
  // Trigger HMR or rebuild
});
```

##### `getCSS(): string`

Get the generated CSS output.

```typescript
const css = engine.getCSS();
```

**Returns:** `string` - Complete CSS with all utilities

**Example:**
```typescript
await engine.build();
const css = engine.getCSS();

// Write to file
import { writeFile } from 'fs/promises';
await writeFile('./dist/styles.css', css);
```

##### `getConfig(): Config`

Get the current configuration.

```typescript
const config = engine.getConfig();
```

**Returns:** `Config` - Validated and merged configuration

**Example:**
```typescript
const config = engine.getConfig();
console.log(config.breakpoints); // { sm: '640px', md: '768px', ... }
```

##### `getStats(): Stats`

Get build statistics.

```typescript
const stats = engine.getStats();
```

**Returns:**
```typescript
{
  totalClasses: number;    // Total number of classes
  uniqueClasses: number;   // Unique classes (same as totalClasses)
  cssSize: number;         // CSS output size in bytes
}
```

**Example:**
```typescript
await engine.build();
const stats = engine.getStats();

console.log(`Generated ${stats.uniqueClasses} utilities`);
console.log(`CSS size: ${(stats.cssSize / 1024).toFixed(2)} KB`);
```

##### `clearCache(): void`

Clear internal cache of parsed class nodes.

```typescript
engine.clearCache();
```

**Returns:** `void`

**Use case:** Force complete rebuild

**Example:**
```typescript
// Clear cache and rebuild
engine.clearCache();
await engine.build();
```

##### `shouldWatch(filePath: string): boolean`

Check if a file should be watched based on content patterns.

```typescript
const shouldWatch = engine.shouldWatch('./src/App.tsx');
```

**Parameters:**
- `filePath`: File path to check

**Returns:** `boolean`

**Example:**
```typescript
if (engine.shouldWatch(filePath)) {
  watcher.add(filePath);
}
```

---

### Configuration

#### `defineConfig(config: Partial<Config>): Partial<Config>`

Type-safe configuration helper with autocomplete.

```typescript
import { defineConfig } from 'maven';

export default defineConfig({
  content: ['./src/**/*.tsx'],
  openProps: {
    enabled: true,
    autoImport: true,
  },
  breakpoints: {
    sm: '640px',
    md: '768px',
  },
});
```

**Parameters:**
- `config`: Partial configuration object

**Returns:** Same config object (for type inference)

**Benefits:**
- TypeScript autocomplete
- Type checking
- IntelliSense support

---

## Parser API

Low-level parsing utilities for working with class names.

### tokenize

Tokenize a class name into tokens.

```typescript
import { tokenize, TokenType } from 'maven';

const tokens = tokenize('bg:blue-5:hover@md');
```

**Signature:**
```typescript
function tokenize(className: string): Token[]
```

**Parameters:**
- `className`: Class name to tokenize

**Returns:** Array of tokens

**Example:**
```typescript
import { tokenize } from 'maven';

const tokens = tokenize('bg:blue-5:hover@md');

// [
//   { type: TokenType.PROPERTY, value: 'bg' },
//   { type: TokenType.COLON, value: ':' },
//   { type: TokenType.VALUE, value: 'blue-5' },
//   { type: TokenType.COLON, value: ':' },
//   { type: TokenType.STATE, value: 'hover' },
//   { type: TokenType.AT, value: '@' },
//   { type: TokenType.BREAKPOINT, value: 'md' },
// ]
```

### parse

Parse a class name into an AST node.

```typescript
import { parse } from 'maven';

const result = parse('bg:blue-5:hover@md');
```

**Signature:**
```typescript
function parse(className: string): ParseResult
```

**Parameters:**
- `className`: Class name to parse

**Returns:** `ParseResult` object

**ParseResult Type:**
```typescript
type ParseResult =
  | { success: true; node: ClassNode }
  | { success: false; error: ParseError }
```

**Example:**
```typescript
import { parse } from 'maven';

const result = parse('bg:blue-5:hover@md');

if (result.success) {
  console.log(result.node);
  // {
  //   type: 'class',
  //   property: 'bg',
  //   values: ['blue-5'],
  //   states: ['hover'],
  //   breakpoints: ['md'],
  //   selectors: [],
  //   important: false,
  //   grouped: [],
  //   raw: 'bg:blue-5:hover@md'
  // }
} else {
  console.error(result.error.message);
}
```

**Error Handling:**
```typescript
const result = parse('invalid::syntax');

if (!result.success) {
  console.error(result.error.message);
  console.error(result.error.position);
}
```

### ClassNode

AST node representing a parsed class.

```typescript
interface ClassNode {
  type: 'class';
  property: string;        // Property name (e.g., 'bg', 'font', 'p')
  values: string[];        // Values (e.g., ['blue-5'], ['20', '30'])
  states: string[];        // Pseudo-states (e.g., ['hover', 'focus'])
  breakpoints: string[];   // Breakpoints (e.g., ['md', 'lg'])
  selectors: string[];     // Child selectors (e.g., ['_h1', '>p'])
  important: boolean;      // !important flag
  grouped: ClassNode[];    // Grouped utilities (for {prop1:val1;prop2:val2})
  raw: string;            // Original class name
}
```

**Example:**
```typescript
const result = parse('{bg:blue;text:white}:hover@md');

if (result.success) {
  const node = result.node;

  console.log(node.property);    // 'group'
  console.log(node.states);      // ['hover']
  console.log(node.breakpoints); // ['md']
  console.log(node.grouped);     // [ClassNode, ClassNode]
}
```

---

## Generator API

Utilities for generating CSS from AST nodes.

### CSSGenerator

Converts AST nodes to CSS rules.

#### Constructor

```typescript
new CSSGenerator(
  config?: Partial<Config>,
  valueMapper?: (property: string, value: string) => string
)
```

**Parameters:**
- `config` (optional): Configuration object
- `valueMapper` (optional): Function to map values (e.g., Open Props mapping)

**Example:**
```typescript
import { CSSGenerator, OpenPropsMapper } from 'maven';

const mapper = new OpenPropsMapper(true);
const generator = new CSSGenerator(
  { breakpoints: { md: '768px' } },
  (prop, val) => mapper.mapValue(prop, val)
);
```

#### Methods

##### `generate(node: ClassNode): CSSRule`

Generate a single CSS rule from a ClassNode.

```typescript
const rule = generator.generate(node);
```

**Parameters:**
- `node`: Parsed ClassNode

**Returns:** `CSSRule` object

**CSSRule Type:**
```typescript
interface CSSRule {
  selector: string;      // CSS selector
  declarations: string;  // CSS declarations
  raw: string;          // Complete CSS rule
  breakpoint?: string;  // Breakpoint name (if any)
  layer?: string;       // Layer name (e.g., 'utilities')
}
```

**Example:**
```typescript
import { parse, CSSGenerator } from 'maven';

const result = parse('bg:blue-5:hover');
if (result.success) {
  const generator = new CSSGenerator();
  const rule = generator.generate(result.node);

  console.log(rule.selector);      // '.bg\:blue-5\:hover:hover'
  console.log(rule.declarations);  // 'background-color: var(--blue-5);'
  console.log(rule.raw);          // '.bg\:blue-5\:hover:hover { background-color: var(--blue-5); }'
}
```

##### `generateCSS(nodes: ClassNode[]): string`

Generate complete CSS from multiple nodes.

```typescript
const css = generator.generateCSS(nodes);
```

**Parameters:**
- `nodes`: Array of ClassNodes

**Returns:** Complete CSS string with layers and media queries

**Example:**
```typescript
import { parse, CSSGenerator } from 'maven';

const nodes = [
  parse('bg:blue-5'),
  parse('font:20@md'),
  parse('p:size-4'),
].filter((r) => r.success).map((r) => r.node);

const generator = new CSSGenerator({
  layers: true,
  openProps: { autoImport: true },
});

const css = generator.generateCSS(nodes);
console.log(css);
// @import "open-props/style";
// @import "open-props/normalize";
//
// @layer utilities {
//   .bg\:blue-5 { background-color: var(--blue-5); }
//   .p\:size-4 { padding: var(--size-4); }
//
//   @media (min-width: 768px) {
//     .font\:20\@md { font-size: 20px; }
//   }
// }
```

---

### PropertyResolver

Resolves property shortcuts to full CSS property names.

#### Static Methods

##### `resolve(property: string): string`

Resolve property shortcut to full name.

```typescript
import { PropertyResolver } from 'maven';

PropertyResolver.resolve('bg');    // 'background-color'
PropertyResolver.resolve('p');     // 'padding'
PropertyResolver.resolve('font');  // 'font-size'
```

**Parameters:**
- `property`: Property shortcut

**Returns:** Full CSS property name

##### `normalizeValue(property: string, value: string): string`

Add units to numeric values where appropriate.

```typescript
PropertyResolver.normalizeValue('font-size', '20');  // '20px'
PropertyResolver.normalizeValue('padding', '4');     // '4px'
PropertyResolver.normalizeValue('line-height', '1.5'); // '1.5' (no units)
PropertyResolver.normalizeValue('z-index', '100');   // '100' (no units)
```

**Parameters:**
- `property`: CSS property name
- `value`: Value to normalize

**Returns:** Normalized value with units (if needed)

##### `isMultiProperty(property: string): boolean`

Check if property is multi-property (px, py, mx, my).

```typescript
PropertyResolver.isMultiProperty('px');  // true
PropertyResolver.isMultiProperty('py');  // true
PropertyResolver.isMultiProperty('p');   // false
```

##### `splitMultiProperty(property: string): string[]`

Split multi-property into individual properties.

```typescript
PropertyResolver.splitMultiProperty('px');  // ['padding-left', 'padding-right']
PropertyResolver.splitMultiProperty('py');  // ['padding-top', 'padding-bottom']
PropertyResolver.splitMultiProperty('mx');  // ['margin-left', 'margin-right']
```

##### `getImpliedPropertyValue(property: string): PropertyValue | undefined`

Get implied property-value for value-implied utilities.

```typescript
PropertyResolver.getImpliedPropertyValue('flex');
// { property: 'display', value: 'flex' }

PropertyResolver.getImpliedPropertyValue('block');
// { property: 'display', value: 'block' }

PropertyResolver.getImpliedPropertyValue('bold');
// { property: 'font-weight', value: 'bold' }
```

---

### Selector Builder

Utilities for building and escaping CSS selectors.

#### Functions

##### `escapeClassName(className: string): string`

Escape special characters in class names for CSS selectors.

```typescript
import { escapeClassName } from 'maven';

escapeClassName('bg:blue-5');           // 'bg\\:blue-5'
escapeClassName('font:20@md');          // 'font\\:20\\@md'
escapeClassName('{bg:blue;p:4}:hover'); // '\\{bg\\:blue\\;p\\:4\\}\\:hover'
```

##### `buildSelector(className: string, states: string[], selectors: string[]): string`

Build complete CSS selector with states and child selectors.

```typescript
import { buildSelector } from 'maven';

buildSelector('bg:blue-5', ['hover'], []);
// '.bg\\:blue-5\\:hover:hover'

buildSelector('text:red', [], ['_h1']);
// '.text\\:red_h1 h1'

buildSelector('p:4', ['hover'], ['>div']);
// '.p\\:4\\:hover\\>div:hover > div'
```

**Parameters:**
- `className`: Class name to escape
- `states`: Array of pseudo-states
- `selectors`: Array of child selectors

**Returns:** Complete CSS selector string

##### `generateGroupClassName(raw: string): string`

Generate unique class name for grouped syntax.

```typescript
import { generateGroupClassName } from 'maven';

generateGroupClassName('{bg:blue;text:white}:hover');
// 'group-a1b2c3d4' (hash-based unique name)
```

**Parameters:**
- `raw`: Raw grouped class string

**Returns:** Unique class name

---

## Extractor API

Utilities for scanning files and extracting class names.

### FileScanner

Scans directories for files matching glob patterns.

#### Constructor

```typescript
new FileScanner()
```

#### Methods

##### `scan(patterns: string[], options?: ScanOptions): Promise<string[]>`

Scan files matching glob patterns.

```typescript
import { FileScanner } from 'maven';

const scanner = new FileScanner();
const files = await scanner.scan(['./src/**/*.tsx'], {
  cwd: process.cwd(),
  ignore: ['**/*.test.tsx'],
});
```

**Parameters:**
- `patterns`: Array of glob patterns
- `options` (optional):
  - `cwd`: Working directory
  - `ignore`: Patterns to ignore

**Returns:** `Promise<string[]>` - Array of absolute file paths

**Example:**
```typescript
const scanner = new FileScanner();

const files = await scanner.scan(
  ['./src/**/*.{ts,tsx}', './components/**/*.tsx'],
  {
    cwd: __dirname,
    ignore: ['**/*.test.tsx', '**/*.stories.tsx'],
  }
);

console.log(`Found ${files.length} files`);
```

##### `watch(patterns: string[], onChange: (file: string) => void, options?: ScanOptions): () => void`

Watch files for changes.

```typescript
const cleanup = scanner.watch(
  ['./src/**/*.tsx'],
  (changedFile) => {
    console.log(`File changed: ${changedFile}`);
  }
);

// Later: cleanup()
```

**Parameters:**
- `patterns`: Glob patterns to watch
- `onChange`: Callback for file changes
- `options` (optional): Same as `scan()`

**Returns:** Cleanup function

**Example:**
```typescript
const scanner = new FileScanner();

const cleanup = scanner.watch(
  ['./src/**/*.tsx'],
  async (file) => {
    console.log(`File changed: ${file}`);
    await engine.updateFile(file);
  },
  { cwd: process.cwd() }
);

// Stop watching
process.on('SIGINT', () => {
  cleanup();
  process.exit(0);
});
```

---

### ClassExtractor

Extracts class names from file content.

#### Constructor

```typescript
new ClassExtractor()
```

#### Methods

##### `extractFromFile(filePath: string): Promise<Set<string>>`

Extract class names from a single file.

```typescript
import { ClassExtractor } from 'maven';

const extractor = new ClassExtractor();
const classes = await extractor.extractFromFile('./src/App.tsx');
```

**Parameters:**
- `filePath`: Absolute path to file

**Returns:** `Promise<Set<string>>` - Set of class names

**Example:**
```typescript
const extractor = new ClassExtractor();
const classes = await extractor.extractFromFile('./src/components/Button.tsx');

console.log([...classes]);
// ['bg:blue-5', 'text:white', 'p:2|4', 'rounded:2', '{bg:blue-6}:hover']
```

##### `extractFromFiles(filePaths: string[]): Promise<Set<string>>`

Extract class names from multiple files.

```typescript
const classes = await extractor.extractFromFiles(files);
```

**Parameters:**
- `filePaths`: Array of absolute file paths

**Returns:** `Promise<Set<string>>` - Set of all class names

**Example:**
```typescript
const scanner = new FileScanner();
const extractor = new ClassExtractor();

const files = await scanner.scan(['./src/**/*.tsx']);
const classes = await extractor.extractFromFiles(files);

console.log(`Extracted ${classes.size} unique classes`);
```

##### `extractFromContent(content: string, fileType: FileType): Set<string>`

Extract class names from string content.

```typescript
import { ClassExtractor, FileType } from 'maven';

const extractor = new ClassExtractor();
const content = '<div class="bg:blue-5 p:4">Hello</div>';
const classes = extractor.extractFromContent(content, FileType.HTML);
```

**Parameters:**
- `content`: File content as string
- `fileType`: File type enum

**Returns:** `Set<string>` - Set of class names

**Example:**
```typescript
import { ClassExtractor, FileType } from 'maven';

const extractor = new ClassExtractor();

const tsxContent = `
  export function Button() {
    return <button className="bg:blue-5 text:white p:2|4">Click</button>;
  }
`;

const classes = extractor.extractFromContent(tsxContent, FileType.TSX);
console.log([...classes]);
// ['bg:blue-5', 'text:white', 'p:2|4']
```

---

## Open Props API

Utilities for Open Props token mapping.

### OpenPropsMapper

Maps values to Open Props CSS variables.

#### Constructor

```typescript
new OpenPropsMapper(
  enabled?: boolean,
  customTokens?: Record<string, string>
)
```

**Parameters:**
- `enabled` (optional): Enable Open Props mapping (default: `true`)
- `customTokens` (optional): Custom token overrides

**Example:**
```typescript
import { OpenPropsMapper } from 'maven';

const mapper = new OpenPropsMapper(true, {
  brand: '--my-brand-color',
  accent: '--my-accent-color',
});
```

#### Methods

##### `mapValue(property: string, value: string): string`

Map a value to Open Props variable or return original.

```typescript
const mapped = mapper.mapValue('background-color', 'blue-5');
// 'var(--blue-5)'

const literal = mapper.mapValue('background-color', '#ff0000');
// '#ff0000'
```

**Parameters:**
- `property`: CSS property name
- `value`: Value to map

**Returns:** Mapped value (CSS variable or original)

**Example:**
```typescript
import { OpenPropsMapper } from 'maven';

const mapper = new OpenPropsMapper(true);

// Color tokens
mapper.mapValue('background-color', 'blue-5');     // 'var(--blue-5)'
mapper.mapValue('color', 'blue');                  // 'var(--blue-5)' (default shade)

// Size tokens
mapper.mapValue('padding', 'size-4');              // 'var(--size-4)'
mapper.mapValue('padding', '4');                   // 'var(--size-4)' (inferred)

// Font size tokens
mapper.mapValue('font-size', 'size-3');            // 'var(--font-size-3)'
mapper.mapValue('font-size', '3');                 // 'var(--font-size-3)' (inferred)

// Shadow tokens
mapper.mapValue('box-shadow', '2');                // 'var(--shadow-2)' (inferred)

// Literals (unchanged)
mapper.mapValue('background-color', '#ff0000');    // '#ff0000'
mapper.mapValue('padding', '20px');                // '20px'
mapper.mapValue('color', 'transparent');           // 'transparent'
```

##### `mapValues(property: string, values: string[]): string[]`

Batch map multiple values.

```typescript
const mapped = mapper.mapValues('padding', ['size-2', 'size-4']);
// ['var(--size-2)', 'var(--size-4)']
```

**Parameters:**
- `property`: CSS property name
- `values`: Array of values to map

**Returns:** Array of mapped values

---

### Token Utilities

#### `isOpenPropsToken(value: string): boolean`

Check if a value is an Open Props token.

```typescript
import { isOpenPropsToken } from 'maven';

isOpenPropsToken('blue-5');      // true
isOpenPropsToken('size-4');      // true
isOpenPropsToken('shadow-2');    // true
isOpenPropsToken('gradient-15'); // true
isOpenPropsToken('not-a-token'); // false
```

#### `getOpenPropsVariable(token: string): string | undefined`

Get CSS variable name for a token.

```typescript
import { getOpenPropsVariable } from 'maven';

getOpenPropsVariable('blue-5');      // '--blue-5'
getOpenPropsVariable('size-4');      // '--size-4'
getOpenPropsVariable('shadow-2');    // '--shadow-2'
getOpenPropsVariable('not-a-token'); // undefined
```

---

## Vite Plugin API

### Default Export

```typescript
import maven from 'maven/vite';
```

**Signature:**
```typescript
function maven(config?: Partial<Config>): Plugin
```

**Parameters:**
- `config` (optional): Maven configuration. If omitted or if `content` is empty, the plugin will auto-detect your framework and use appropriate defaults.

**Returns:** Vite plugin object

**Framework Auto-Detection:**

When called without configuration or with an empty `content` array, the plugin automatically detects your framework (React, Vue, Svelte, SvelteKit) and applies the correct content patterns:

```typescript
// vite.config.ts - Auto-detection
import { defineConfig } from 'vite';
import { sveltekit } from '@sveltejs/kit/vite';
import maven from 'maven/vite';

export default defineConfig({
  plugins: [
    sveltekit(),
    maven(), // Auto-detects SvelteKit!
  ],
});
```

**Supported Frameworks:**
- **React**: `./index.html` and `./src/**/*.{ts,tsx,js,jsx}`
- **Vue**: `./index.html` and `./src/**/*.{vue,ts,js}`
- **Svelte**: `./index.html` and `./src/**/*.{svelte,ts,js}`
- **SvelteKit**: `./src/**/*.{svelte,ts,js}` and `./src/app.html`

**Manual Configuration:**

You can also pass explicit configuration:

```typescript
// vite.config.ts - Manual configuration
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import maven from 'maven/vite';

export default defineConfig({
  plugins: [
    react(),
    maven({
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
    }),
  ],
});
```

### Virtual Module

The plugin provides a virtual module for importing generated CSS:

```typescript
import 'virtual:maven.css';
```

**Usage in app:**
```typescript
// src/main.tsx
import 'virtual:maven.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
```

---

## TypeScript Types

### Exported Types

```typescript
import type {
  Config,
  ClassNode,
  Token,
  ParseResult,
} from 'maven';
```

### Config

```typescript
interface Config {
  content: string[];
  output?: string;
  root?: string;
  isDev: boolean;

  openProps: {
    enabled: boolean;
    autoImport: boolean;
    customTokens?: Record<string, string>;
  };

  breakpoints: Record<string, string>;
  colors?: Record<string, string>;
  utilities?: Record<string, string>;

  layers: boolean;
  minify: boolean;
  sourcemap: boolean;

  cache?: {
    enabled: boolean;
    directory?: string;
  };
}
```

### ClassNode

```typescript
interface ClassNode {
  type: 'class';
  property: string;
  values: string[];
  states: string[];
  breakpoints: string[];
  selectors: string[];
  important: boolean;
  grouped: ClassNode[];
  raw: string;
}
```

### Token

```typescript
interface Token {
  type: TokenType;
  value: string;
}

enum TokenType {
  PROPERTY,
  COLON,
  VALUE,
  PIPE,
  STATE,
  BREAKPOINT,
  AT,
  SELECTOR,
  IMPORTANT,
  LBRACE,
  RBRACE,
  SEMICOLON,
}
```

### ParseResult

```typescript
type ParseResult =
  | { success: true; node: ClassNode }
  | { success: false; error: ParseError }
```

### ParseError

```typescript
class ParseError extends Error {
  position: number;

  constructor(message: string, position?: number);
}
```

---

## Complete Examples

### Custom Build Script

```typescript
// build.ts
import { Maven } from 'maven';
import { writeFile } from 'fs/promises';

async function build() {
  const engine = new Maven({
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
    minify: true,
    layers: true,
  });

  console.log('Building CSS...');
  await engine.build();

  const css = engine.getCSS();
  const stats = engine.getStats();

  console.log(`Generated ${stats.uniqueClasses} utilities`);
  console.log(`CSS size: ${(stats.cssSize / 1024).toFixed(2)} KB`);

  await writeFile('./dist/styles.css', css);
  console.log('CSS written to dist/styles.css');
}

build().catch(console.error);
```

### File Watcher

```typescript
// watch.ts
import { Maven } from 'maven';
import { watch } from 'chokidar';
import { writeFile } from 'fs/promises';

const engine = new Maven({
  content: ['./src/**/*.tsx'],
  isDev: true,
});

// Initial build
await engine.build();
await writeFile('./dist/styles.css', engine.getCSS());
console.log('Initial build complete');

// Watch for changes
const watcher = watch('./src/**/*.tsx', {
  ignoreInitial: true,
});

watcher.on('change', async (file) => {
  console.log(`File changed: ${file}`);

  await engine.updateFile(file);
  await writeFile('./dist/styles.css', engine.getCSS());

  console.log('CSS updated');
});

console.log('Watching for changes...');
```

### Custom Value Mapper

```typescript
// custom-mapper.ts
import { CSSGenerator, OpenPropsMapper } from 'maven';

// Create custom mapper
class CustomMapper {
  private openPropsMapper: OpenPropsMapper;
  private customValues: Map<string, string>;

  constructor() {
    this.openPropsMapper = new OpenPropsMapper(true);
    this.customValues = new Map([
      ['brand', 'var(--my-brand-color)'],
      ['accent', 'var(--my-accent-color)'],
    ]);
  }

  mapValue(property: string, value: string): string {
    // Check custom values first
    if (this.customValues.has(value)) {
      return this.customValues.get(value)!;
    }

    // Fall back to Open Props
    return this.openPropsMapper.mapValue(property, value);
  }
}

// Use custom mapper
const mapper = new CustomMapper();
const generator = new CSSGenerator(
  {},
  (prop, val) => mapper.mapValue(prop, val)
);
```

### Parse and Analyze Classes

```typescript
// analyze.ts
import { parse, FileScanner, ClassExtractor } from 'maven';

async function analyzeProject() {
  const scanner = new FileScanner();
  const extractor = new ClassExtractor();

  // Scan and extract
  const files = await scanner.scan(['./src/**/*.tsx']);
  const classes = await extractor.extractFromFiles(files);

  // Analyze each class
  const analysis = {
    total: classes.size,
    withStates: 0,
    withBreakpoints: 0,
    grouped: 0,
    important: 0,
    properties: new Set<string>(),
  };

  for (const className of classes) {
    const result = parse(className);

    if (result.success) {
      const node = result.node;

      if (node.states.length > 0) analysis.withStates++;
      if (node.breakpoints.length > 0) analysis.withBreakpoints++;
      if (node.grouped.length > 0) analysis.grouped++;
      if (node.important) analysis.important++;

      analysis.properties.add(node.property);
    }
  }

  console.log('Project Analysis:');
  console.log(`Total classes: ${analysis.total}`);
  console.log(`With states: ${analysis.withStates}`);
  console.log(`With breakpoints: ${analysis.withBreakpoints}`);
  console.log(`Grouped: ${analysis.grouped}`);
  console.log(`Important: ${analysis.important}`);
  console.log(`Unique properties: ${analysis.properties.size}`);
}

analyzeProject().catch(console.error);
```

---

## Next Steps

- **[Getting Started](./GETTING_STARTED.md)** - Installation and setup guide
- **[Configuration](./CONFIGURATION.md)** - Complete configuration reference
- **[Syntax Cheatsheet](./SYNTAX_CHEATSHEET.md)** - Master CSS syntax guide
- **[Open Props Integration](./OPEN_PROPS.md)** - Design tokens guide

---

**Need help?** Check out the [GitHub Repository](https://github.com/your-username/maven) for examples and issues.
