import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CSSEngine } from '../../src/core/engine.js';
import { writeFile, mkdir, rm } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';

describe('CSSEngine Integration', () => {
  let testDir: string;

  beforeEach(async () => {
    // Create a temporary test directory
    testDir = join(tmpdir(), `maven-test-${Date.now()}`);
    await mkdir(testDir, { recursive: true });
  });

  afterEach(async () => {
    // Clean up test directory
    try {
      await rm(testDir, { recursive: true, force: true });
    } catch (err) {
      // Ignore cleanup errors
    }
  });

  it('builds CSS from HTML files', async () => {
    // Create test HTML file
    const htmlFile = join(testDir, 'test.html');
    await writeFile(
      htmlFile,
      `
      <!DOCTYPE html>
      <html>
        <body>
          <div class="bg:blue-5 p:size-4 rounded:2">
            <h1 class="font:size-6 text:gray-12">Hello</h1>
          </div>
        </body>
      </html>
    `
    );

    // Initialize engine
    const engine = new CSSEngine({
      content: [join(testDir, '*.html')],
      root: testDir,
      openProps: { enabled: true, autoImport: false },
      layers: false,
    });

    // Build
    await engine.build();

    // Get CSS
    const css = engine.getCSS();

    // Verify CSS contains expected rules
    expect(css).toContain('.bg\\:blue-5');
    expect(css).toContain('background-color: var(--blue-5)');
    expect(css).toContain('.p\\:size-4');
    expect(css).toContain('padding: var(--size-4)');
    expect(css).toContain('.rounded\\:2');
    expect(css).toContain('border-radius: var(--radius-2)');
    expect(css).toContain('.font\\:size-6');
    expect(css).toContain('font-size: var(--font-size-6)');
  });

  it('builds CSS from JSX files', async () => {
    // Create test JSX file
    const jsxFile = join(testDir, 'Component.jsx');
    await writeFile(
      jsxFile,
      `
      export function Component() {
        return (
          <div className="flex gap:size-2 p:4">
            <button className="bg:blue-6:hover text:white">Click</button>
          </div>
        );
      }
    `
    );

    const engine = new CSSEngine({
      content: [join(testDir, '*.jsx')],
      root: testDir,
      openProps: { enabled: true, autoImport: false },
      layers: false,
    });

    await engine.build();
    const css = engine.getCSS();

    expect(css).toContain('.flex');
    expect(css).toContain('display: flex');
    expect(css).toContain('.gap\\:size-2');
    expect(css).toContain('gap: var(--size-2)');
    expect(css).toContain('.bg\\:blue-6\\:hover:hover');
    expect(css).toContain('background-color: var(--blue-6)');
  });

  it('handles responsive utilities', async () => {
    const htmlFile = join(testDir, 'responsive.html');
    await writeFile(
      htmlFile,
      `
      <div class="font:12@sm font:16@md font:20@lg">
        Responsive text
      </div>
    `
    );

    const engine = new CSSEngine({
      content: [join(testDir, '*.html')],
      root: testDir,
      breakpoints: {
        sm: '640px',
        md: '768px',
        lg: '1024px',
      },
      layers: false,
    });

    await engine.build();
    const css = engine.getCSS();

    expect(css).toContain('@media (min-width: 640px)');
    expect(css).toContain('@media (min-width: 768px)');
    expect(css).toContain('@media (min-width: 1024px)');
    expect(css).toContain('font-size: 12px');
    expect(css).toContain('font-size: 16px');
    expect(css).toContain('font-size: 20px');
  });

  it('handles grouped syntax', async () => {
    const htmlFile = join(testDir, 'grouped.html');
    await writeFile(
      htmlFile,
      `
      <button class="{bg:blue-6;text:white;p:2|4}:hover">
        Hover me
      </button>
    `
    );

    const engine = new CSSEngine({
      content: [join(testDir, '*.html')],
      root: testDir,
      openProps: { enabled: true, autoImport: false },
      layers: false,
    });

    await engine.build();
    const css = engine.getCSS();

    // Should contain a group class
    expect(css).toMatch(/\.group-[a-f0-9]+:hover/);
    expect(css).toContain('background-color: var(--blue-6)');
    expect(css).toContain('color: white');
    // With Open Props enabled, padding values get mapped to size tokens
    expect(css).toContain('padding: var(--size-2) var(--size-4)');
  });

  it('provides build statistics', async () => {
    const htmlFile = join(testDir, 'stats.html');
    await writeFile(
      htmlFile,
      `
      <div class="bg:blue p:4 m:2 flex">Test</div>
    `
    );

    const engine = new CSSEngine({
      content: [join(testDir, '*.html')],
      root: testDir,
      layers: false,
    });

    await engine.build();
    const stats = engine.getStats();

    expect(stats.uniqueClasses).toBeGreaterThan(0);
    expect(stats.totalClasses).toBe(stats.uniqueClasses);
    expect(stats.cssSize).toBeGreaterThan(0);
  });

  it('updates CSS for changed files', async () => {
    const htmlFile = join(testDir, 'update.html');
    await writeFile(htmlFile, '<div class="bg:blue"></div>');

    const engine = new CSSEngine({
      content: [join(testDir, '*.html')],
      root: testDir,
      layers: false,
    });

    await engine.build();
    let css = engine.getCSS();

    expect(css).toContain('.bg\\:blue');
    expect(css).not.toContain('.text\\:red');

    // Update file
    await writeFile(htmlFile, '<div class="bg:blue text:red"></div>');
    await engine.updateFile(htmlFile);

    css = engine.getCSS();
    expect(css).toContain('.bg\\:blue');
    expect(css).toContain('.text\\:red');
  });

  it('includes Open Props imports when configured', async () => {
    const htmlFile = join(testDir, 'imports.html');
    await writeFile(htmlFile, '<div class="bg:blue"></div>');

    const engine = new CSSEngine({
      content: [join(testDir, '*.html')],
      root: testDir,
      openProps: { enabled: true, autoImport: true },
      layers: false,
    });

    await engine.build();
    const css = engine.getCSS();

    expect(css).toContain('@import "open-props/style"');
    expect(css).toContain('@import "open-props/normalize"');
  });

  it('wraps CSS in layers when configured', async () => {
    const htmlFile = join(testDir, 'layers.html');
    await writeFile(htmlFile, '<div class="bg:blue"></div>');

    const engine = new CSSEngine({
      content: [join(testDir, '*.html')],
      root: testDir,
      layers: true,
    });

    await engine.build();
    const css = engine.getCSS();

    expect(css).toContain('@layer utilities');
  });

  it('clears cache', async () => {
    const htmlFile = join(testDir, 'cache.html');
    await writeFile(htmlFile, '<div class="bg:blue"></div>');

    const engine = new CSSEngine({
      content: [join(testDir, '*.html')],
      root: testDir,
      layers: false,
    });

    await engine.build();
    let stats = engine.getStats();
    expect(stats.uniqueClasses).toBeGreaterThan(0);

    engine.clearCache();
    stats = engine.getStats();
    expect(stats.uniqueClasses).toBe(0);
    expect(stats.cssSize).toBe(0);
  });
});
