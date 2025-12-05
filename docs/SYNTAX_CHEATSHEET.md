# Maven Syntax Cheatsheet

**Quick reference for Master CSS-inspired utility syntax with Open Props integration**

---

## Table of Contents

- [Basic Syntax](#basic-syntax)
- [Property Shortcuts](#property-shortcuts)
- [Multi-Value Utilities](#multi-value-utilities)
- [State Modifiers](#state-modifiers)
- [Responsive Breakpoints](#responsive-breakpoints)
- [Selectors](#selectors)
- [Grouped Syntax](#grouped-syntax)
- [Important Flag](#important-flag)
- [Open Props Integration](#open-props-integration)

---

## Basic Syntax

### Pattern: `property:value`

```html
<!-- Background -->
<div class="bg:blue-5">            → background-color: var(--blue-5)
<div class="bg:#ff0000">            → background-color: #ff0000

<!-- Text Color -->
<div class="text:gray-9">           → color: var(--gray-9)
<div class="text:white">            → color: white

<!-- Padding -->
<div class="p:size-4">              → padding: var(--size-4)
<div class="p:20px">                → padding: 20px

<!-- Margin -->
<div class="m:size-2">              → margin: var(--size-2)

<!-- Width & Height -->
<div class="w:100%">                → width: 100%
<div class="h:size-10">             → height: var(--size-10)

<!-- Font Size -->
<div class="font:size-3">           → font-size: var(--font-size-3)
<div class="font:20px">             → font-size: 20px

<!-- Border Radius -->
<div class="rounded:2">             → border-radius: var(--radius-2)
<div class="rounded:round">         → border-radius: var(--radius-round)

<!-- Box Shadow -->
<div class="shadow:2">              → box-shadow: var(--shadow-2)

<!-- Z-Index -->
<div class="z:100">                 → z-index: 100
```

---

## Property Shortcuts

### Common Abbreviations

| Shorthand | Full Property | Example |
|-----------|---------------|---------|
| `bg` | `background-color` | `bg:blue-5` |
| `text` | `color` | `text:red-9` |
| `font` | `font-size` | `font:size-3` |
| `p` | `padding` | `p:size-4` |
| `px` | `padding-left padding-right` | `px:size-4` |
| `py` | `padding-top padding-bottom` | `py:size-2` |
| `pt` | `padding-top` | `pt:size-1` |
| `pr` | `padding-right` | `pr:size-1` |
| `pb` | `padding-bottom` | `pb:size-1` |
| `pl` | `padding-left` | `pl:size-1` |
| `m` | `margin` | `m:size-2` |
| `mx` | `margin-left margin-right` | `mx:auto` |
| `my` | `margin-top margin-bottom` | `my:size-4` |
| `mt` | `margin-top` | `mt:size-2` |
| `mr` | `margin-right` | `mr:size-2` |
| `mb` | `margin-bottom` | `mb:size-2` |
| `ml` | `margin-left` | `ml:size-2` |
| `w` | `width` | `w:100%` |
| `h` | `height` | `h:100vh` |
| `rounded` | `border-radius` | `rounded:2` |
| `shadow` | `box-shadow` | `shadow:3` |
| `leading` | `line-height` | `leading:3` |
| `tracking` | `letter-spacing` | `tracking:2` |

### Value-Implied Utilities

**Display:**
```html
<div class="flex">                  → display: flex
<div class="grid">                  → display: grid
<div class="block">                 → display: block
<div class="inline">                → display: inline
<div class="inline-block">          → display: inline-block
<div class="hidden">                → display: none
```

**Position:**
```html
<div class="abs">                   → position: absolute
<div class="rel">                   → position: relative
<div class="fixed">                 → position: fixed
<div class="sticky">                → position: sticky
```

**Text Transform:**
```html
<div class="uppercase">             → text-transform: uppercase
<div class="lowercase">             → text-transform: lowercase
<div class="capitalize">            → text-transform: capitalize
```

**Font Style:**
```html
<div class="bold">                  → font-weight: bold
<div class="italic">                → font-style: italic
```

**Text Decoration:**
```html
<div class="underline">             → text-decoration: underline
<div class="line-through">          → text-decoration: line-through
<div class="no-underline">          → text-decoration: none
```

---

## Multi-Value Utilities

### Pattern: `property:value1|value2|value3`

Use the pipe (`|`) separator for properties that accept multiple values:

```html
<!-- Padding (top/bottom left/right) -->
<div class="p:4|8">                 → padding: var(--size-4) var(--size-8)

<!-- Padding (top right bottom left) -->
<div class="p:1|2|3|4">             → padding: 1px 2px 3px 4px

<!-- Border (width style color) -->
<div class="border:1|solid|gray-5"> → border: 1px solid var(--gray-5)

<!-- Flex (grow shrink basis) -->
<div class="flex:1|1|auto">         → flex: 1 1 auto

<!-- Margin (auto centering) -->
<div class="m:0|auto">              → margin: 0 auto
```

---

## State Modifiers

### Pattern: `property:value:state`

Add pseudo-class states with additional colons:

```html
<!-- Hover -->
<div class="bg:blue-5:hover">       → .bg\:blue-5\:hover:hover { background-color: var(--blue-5); }
<div class="text:white:hover">      → .text\:white\:hover:hover { color: white; }

<!-- Focus -->
<input class="border:blue-6:focus"> → .border\:blue-6\:focus:focus { border: var(--blue-6); }

<!-- Active -->
<button class="bg:blue-7:active">   → .bg\:blue-7\:active:active { background-color: var(--blue-7); }

<!-- Multiple States -->
<div class="bg:blue:hover:focus">   → .bg\:blue\:hover\:focus:hover:focus { ... }
```

**Supported States:**
- `:hover`
- `:focus`
- `:active`
- `:visited`
- `:disabled`
- `:checked`
- `:focus-within`
- `:focus-visible`
- `:target`
- `:first`
- `:last`
- `:odd`
- `:even`
- `:before`
- `:after`

---

## Responsive Breakpoints

### Pattern: `property:value@breakpoint`

Add `@` followed by breakpoint name for responsive utilities:

```html
<!-- Single Breakpoint -->
<div class="font:12@sm">            → @media (min-width: 640px) { font-size: 12px; }
<div class="p:size-4@md">           → @media (min-width: 768px) { padding: var(--size-4); }
<div class="grid-cols:3@lg">        → @media (min-width: 1024px) { ... }

<!-- Multiple Breakpoints (Mobile-First) -->
<div class="font:12 font:16@md font:20@lg">
<!-- 12px default, 16px on md+, 20px on lg+ -->

<!-- Max-Width Breakpoints -->
<div class="hidden@<md">            → @media (max-width: 768px) { display: none; }
```

**Default Breakpoints:**
| Name | Width |
|------|-------|
| `sm` | 640px |
| `md` | 768px |
| `lg` | 1024px |
| `xl` | 1280px |

---

## Selectors

### Descendant Selector: `property:value_element`

```html
<!-- Descendant (space) -->
<div class="font:20_h1">            → .font\:20_h1 h1 { font-size: 20px; }
<div class="text:blue_p">           → .text\:blue_p p { color: var(--blue); }

<!-- Target nested elements -->
<article class="text:gray-9_p">
  <p>This text will be gray</p>
</article>
```

### Child Selector: `property:value>element`

```html
<!-- Direct Children (>) -->
<div class="color:red>p">           → .color\:red\>p > p { color: var(--red); }
<div class="p:4>div">               → .p\:4\>div > div { padding: var(--size-4); }

<!-- Only immediate children affected -->
<div class="text:blue>span">
  <span>Blue text</span>
  <div><span>Not blue</span></div>
</div>
```

### Adjacent Sibling: `property:value+element`

```html
<div class="mt:4+div">              → .mt\:4+div + div { margin-top: var(--size-4); }
```

### General Sibling: `property:value~element`

```html
<div class="opacity:0.5~p">         → .opacity\:0.5~p ~ p { opacity: 0.5; }
```

---

## Grouped Syntax

### Pattern: `{property1:value1;property2:value2}:state@breakpoint`

Group multiple utilities that share the same modifiers:

```html
<!-- Basic Grouping -->
<div class="{font:20;bg:blue}">
<!-- Generates single class with both properties -->

<!-- Grouped with Hover -->
<button class="{bg:blue-6;text:white;p:2|4}:hover">
<!-- All three properties apply on hover -->

<!-- Grouped with Breakpoint -->
<div class="{font:size-4;p:size-6}@md">
<!-- Both properties apply at md breakpoint -->

<!-- Grouped with Both -->
<div class="{bg:blue-5;shadow:2}:hover@lg">
<!-- Both properties apply on hover at lg+ screens -->
```

**Benefits:**
- Reduces repetition of states and breakpoints
- Keeps related styles together
- Cleaner HTML

---

## Important Flag

### Pattern: `property:value!`

Add `!` at the end for `!important`:

```html
<div class="bg:blue!">              → background-color: blue !important;
<div class="z:999!">                → z-index: 999 !important;

<!-- With States -->
<div class="text:red:hover!">       → color: var(--red) !important; (on hover)

<!-- With Breakpoints -->
<div class="p:0@md!">               → padding: 0 !important; (on md+)
```

---

## Open Props Integration

### Color Tokens

**18 Color Palettes × 13 Shades (0-12)**

```html
<!-- Color Shades -->
<div class="bg:blue-0">             → var(--blue-0) // Lightest
<div class="bg:blue-5">             → var(--blue-5) // Medium
<div class="bg:blue-12">            → var(--blue-12) // Darkest

<!-- Available Palettes -->
gray, stone, red, pink, purple, violet, indigo, blue,
cyan, teal, green, lime, yellow, orange, choco, brown,
sand, camo

<!-- Default Shade (5) -->
<div class="bg:blue">               → var(--blue-5)
<div class="text:red">              → var(--red-5)
```

### Size Tokens

**16 Size Steps (0-15)**

```html
<div class="p:size-0">              → var(--size-0)   // 0.25rem
<div class="p:size-4">              → var(--size-4)   // 2rem
<div class="p:size-8">              → var(--size-8)   // 9rem
<div class="p:size-15">             → var(--size-15)  // 30rem

<!-- Fluid Sizes (responsive) -->
<div class="p:size-fluid-3">        → var(--size-fluid-3)

<!-- Auto-Mapping -->
<div class="p:4">                   → var(--size-4)  // Inferred!
<div class="gap:2">                 → var(--size-2)  // Inferred!
```

### Font Size Tokens

**9 Font Sizes (0-8)**

```html
<div class="font:size-0">           → var(--font-size-0)  // 0.75rem
<div class="font:size-3">           → var(--font-size-3)  // 1.125rem
<div class="font:size-6">           → var(--font-size-6)  // 2.25rem

<!-- Auto-Mapping -->
<div class="font:3">                → var(--font-size-3)  // Inferred!
```

### Shadow Tokens

**6 Shadow Levels (1-6)**

```html
<div class="shadow:1">              → var(--shadow-1)  // Subtle
<div class="shadow:3">              → var(--shadow-3)  // Medium
<div class="shadow:6">              → var(--shadow-6)  // Dramatic

<!-- Auto-Mapping -->
<div class="shadow:2">              → var(--shadow-2)  // Inferred!
```

### Gradient Tokens

**30 Hand-Crafted Gradients (1-30)**

```html
<div class="bg:gradient-5">         → var(--gradient-5)
<div class="bg:gradient-15">        → var(--gradient-15)
```

### Border Radius Tokens

```html
<div class="rounded:0">             → var(--radius-0)
<div class="rounded:2">             → var(--radius-2)
<div class="rounded:6">             → var(--radius-6)
<div class="rounded:round">         → var(--radius-round)  // 50%
```

### Other Tokens

```html
<!-- Line Height -->
<div class="leading:2">             → var(--font-lineheight-2)

<!-- Letter Spacing -->
<div class="tracking:3">            → var(--font-letterspacing-3)

<!-- Font Weight -->
<div class="font-weight:7">         → var(--font-weight-7)

<!-- Aspect Ratio -->
<div class="ratio:square">          → var(--ratio-square)
<div class="ratio:widescreen">      → var(--ratio-widescreen)
```

---

## Complex Examples

### Kitchen Sink

```html
<!-- Responsive Card with Hover Effects -->
<div class="{
  bg:white;
  rounded:2;
  shadow:2;
  p:size-4;
  transition:all|300ms
}:hover@md">
  <h2 class="font:size-6 text:gray-12 mb:size-2">
    Card Title
  </h2>
  <p class="text:gray-9 leading:3 mb:size-4">
    Card description text...
  </p>
  <button class="{
    bg:blue-6;
    text:white;
    p:2|4;
    rounded;
    border:none
  }:hover">
    Click Me
  </button>
</div>

<!-- Responsive Grid -->
<div class="grid grid-cols:1 grid-cols:2@md grid-cols:4@lg gap:size-4">
  <!-- Grid items -->
</div>

<!-- Complex Form Input -->
<input class="
  w:100%
  p:size-2|size-3
  border:1|solid|gray-5
  rounded
  focus:border:blue-6:focus
  focus:outline:none:focus
">
```

---

## Tips & Best Practices

### ✅ Do

```html
<!-- Use Open Props tokens -->
<div class="bg:blue-5 p:size-4">

<!-- Group related styles -->
<button class="{bg:blue;text:white;p:2|4}:hover">

<!-- Use responsive breakpoints -->
<div class="font:12@sm font:16@md font:20@lg">
```

### ❌ Don't

```html
<!-- Don't mix px values when tokens exist -->
<div class="p:16px">                <!-- Use p:size-4 instead -->

<!-- Don't repeat states -->
<div class="bg:blue:hover text:white:hover p:4:hover">
<!-- Use grouping: {bg:blue;text:white;p:4}:hover -->

<!-- Don't use !important unless necessary -->
<div class="z:999!">
```

---

## Quick Reference Table

| Syntax | Example | Output |
|--------|---------|--------|
| Basic | `bg:blue-5` | `background-color: var(--blue-5)` |
| Multi-value | `p:4\|8` | `padding: 4px 8px` |
| State | `bg:blue:hover` | `.bg\:blue\:hover:hover { ... }` |
| Breakpoint | `font:20@md` | `@media (min-width: 768px) { ... }` |
| Descendant | `font:20_h1` | `.font\:20_h1 h1 { ... }` |
| Child | `color:red>p` | `.color\:red\>p > p { ... }` |
| Grouped | `{bg:blue;p:4}:hover` | `.group-xxx:hover { ... }` |
| Important | `z:999!` | `z-index: 999 !important` |
| Combined | `{bg:blue;p:4}:hover@md!` | All modifiers together |

---

**For more detailed documentation, see:**
- [Getting Started Guide](./GETTING_STARTED.md)
- [Configuration Guide](./CONFIGURATION.md)
- [Open Props Integration](./OPEN_PROPS.md)
- [API Reference](./API_REFERENCE.md)
