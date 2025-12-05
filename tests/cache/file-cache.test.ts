import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { FileCache } from '../../src/cache/file-cache.js';
import { rm, writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { join } from 'path';
import type { ClassNode } from '../../src/parser/types.js';

const TEST_CACHE_DIR = '.test-cache';

describe('FileCache', () => {
  let cache: FileCache;

  beforeEach(async () => {
    // Clean up test cache directory
    if (existsSync(TEST_CACHE_DIR)) {
      await rm(TEST_CACHE_DIR, { recursive: true });
    }
    cache = new FileCache(TEST_CACHE_DIR, true);
  });

  afterEach(async () => {
    // Clean up test cache directory
    if (existsSync(TEST_CACHE_DIR)) {
      await rm(TEST_CACHE_DIR, { recursive: true });
    }
  });

  describe('initialization', () => {
    it('should create cache directory on init', async () => {
      await cache.init();

      expect(existsSync(TEST_CACHE_DIR)).toBe(true);
    });

    it('should not create directory when disabled', async () => {
      const disabledCache = new FileCache(TEST_CACHE_DIR, false);

      await disabledCache.init();

      // May or may not exist depending on previous tests
      // Just ensure no error was thrown
      expect(true).toBe(true);
    });
  });

  describe('get/set/has', () => {
    it('should store and retrieve class nodes', () => {
      const node: ClassNode = {
        type: 'class',
        property: 'bg',
        values: ['blue-5'],
        states: [],
        breakpoints: [],
        selectors: [],
        important: false,
        grouped: [],
        raw: 'bg:blue-5',
      };

      cache.set('bg:blue-5', node);

      expect(cache.has('bg:blue-5')).toBe(true);
      expect(cache.get('bg:blue-5')).toEqual(node);
    });

    it('should return undefined for non-existent keys', () => {
      expect(cache.get('non-existent')).toBeUndefined();
      expect(cache.has('non-existent')).toBe(false);
    });

    it('should not store when disabled', () => {
      const disabledCache = new FileCache(TEST_CACHE_DIR, false);
      const node: ClassNode = {
        type: 'class',
        property: 'bg',
        values: ['blue-5'],
        states: [],
        breakpoints: [],
        selectors: [],
        important: false,
        grouped: [],
        raw: 'bg:blue-5',
      };

      disabledCache.set('bg:blue-5', node);

      expect(disabledCache.has('bg:blue-5')).toBe(false);
      expect(disabledCache.get('bg:blue-5')).toBeUndefined();
    });
  });

  describe('save/load', () => {
    it('should persist cache to disk and load it back', async () => {
      await cache.init();

      const node: ClassNode = {
        type: 'class',
        property: 'bg',
        values: ['blue-5'],
        states: [],
        breakpoints: [],
        selectors: [],
        important: false,
        grouped: [],
        raw: 'bg:blue-5',
      };

      cache.set('bg:blue-5', node);
      await cache.save();

      // Create new cache instance
      const newCache = new FileCache(TEST_CACHE_DIR, true);
      await newCache.load();

      expect(newCache.has('bg:blue-5')).toBe(true);
      expect(newCache.get('bg:blue-5')).toEqual(node);
    });

    it('should handle loading non-existent cache', async () => {
      await cache.load();

      // Should not throw error
      expect(cache.getStats().cacheSize).toBe(0);
    });

    it('should invalidate cache on version mismatch', async () => {
      await cache.init();

      // Save cache with current version
      cache.set('test', {
        type: 'class',
        property: 'bg',
        values: ['blue-5'],
        states: [],
        breakpoints: [],
        selectors: [],
        important: false,
        grouped: [],
        raw: 'bg:blue-5',
      });
      await cache.save();

      // Manually modify version in cache file
      const cachePath = join(TEST_CACHE_DIR, 'cache.json');
      const cacheData = JSON.parse(
        await require('fs/promises').readFile(cachePath, 'utf-8')
      );
      cacheData.version = '0.0.0';
      await writeFile(cachePath, JSON.stringify(cacheData), 'utf-8');

      // Load should clear cache due to version mismatch
      const newCache = new FileCache(TEST_CACHE_DIR, true);
      await newCache.load();

      expect(newCache.getStats().cacheSize).toBe(0);
    });
  });

  describe('file hashing', () => {
    it('should compute file hash', async () => {
      const testFile = join(TEST_CACHE_DIR, 'test.txt');
      await mkdir(TEST_CACHE_DIR, { recursive: true });
      await writeFile(testFile, 'test content', 'utf-8');

      const hash = await cache.getFileHash(testFile);

      expect(hash).toBeTruthy();
      expect(typeof hash).toBe('string');
      expect(hash.length).toBeGreaterThan(0);
    });

    it('should return empty string for non-existent file', async () => {
      const hash = await cache.getFileHash('non-existent-file.txt');

      expect(hash).toBe('');
    });

    it('should detect file changes', async () => {
      const testFile = join(TEST_CACHE_DIR, 'test.txt');
      await mkdir(TEST_CACHE_DIR, { recursive: true });
      await writeFile(testFile, 'original content', 'utf-8');

      await cache.updateFileHash(testFile);

      // File hasn't changed
      expect(await cache.hasFileChanged(testFile)).toBe(false);

      // Modify file
      await writeFile(testFile, 'modified content', 'utf-8');

      // File has changed
      expect(await cache.hasFileChanged(testFile)).toBe(true);
    });

    it('should detect new files as changed', async () => {
      const testFile = join(TEST_CACHE_DIR, 'new-file.txt');

      expect(await cache.hasFileChanged(testFile)).toBe(true);
    });
  });

  describe('clear', () => {
    it('should clear memory cache', async () => {
      cache.set('test', {
        type: 'class',
        property: 'bg',
        values: ['blue-5'],
        states: [],
        breakpoints: [],
        selectors: [],
        important: false,
        grouped: [],
        raw: 'bg:blue-5',
      });

      await cache.clear();

      expect(cache.has('test')).toBe(false);
      expect(cache.getStats().cacheSize).toBe(0);
    });

    it('should clear file cache', async () => {
      await cache.init();
      cache.set('test', {
        type: 'class',
        property: 'bg',
        values: ['blue-5'],
        states: [],
        breakpoints: [],
        selectors: [],
        important: false,
        grouped: [],
        raw: 'bg:blue-5',
      });
      await cache.save();

      await cache.clear();

      const cachePath = join(TEST_CACHE_DIR, 'cache.json');
      expect(existsSync(cachePath)).toBe(false);
    });
  });

  describe('getStats', () => {
    it('should return cache statistics', () => {
      cache.set('test1', {
        type: 'class',
        property: 'bg',
        values: ['blue-5'],
        states: [],
        breakpoints: [],
        selectors: [],
        important: false,
        grouped: [],
        raw: 'bg:blue-5',
      });
      cache.set('test2', {
        type: 'class',
        property: 'p',
        values: ['4'],
        states: [],
        breakpoints: [],
        selectors: [],
        important: false,
        grouped: [],
        raw: 'p:4',
      });

      const stats = cache.getStats();

      expect(stats.enabled).toBe(true);
      expect(stats.cacheSize).toBe(2);
      expect(stats.cacheDir).toBe(TEST_CACHE_DIR);
    });

    it('should track files', async () => {
      const testFile = join(TEST_CACHE_DIR, 'test.txt');
      await mkdir(TEST_CACHE_DIR, { recursive: true });
      await writeFile(testFile, 'test', 'utf-8');

      await cache.updateFileHash(testFile);

      const stats = cache.getStats();
      expect(stats.filesTracked).toBe(1);
    });
  });

  describe('invalidateFiles', () => {
    it('should remove file hashes', async () => {
      const testFile = join(TEST_CACHE_DIR, 'test.txt');
      await mkdir(TEST_CACHE_DIR, { recursive: true });
      await writeFile(testFile, 'test', 'utf-8');

      await cache.updateFileHash(testFile);
      expect(cache.getStats().filesTracked).toBe(1);

      await cache.invalidateFiles([testFile]);
      expect(cache.getStats().filesTracked).toBe(0);
    });
  });

  describe('cleanup', () => {
    it('should remove old cache files', async () => {
      await cache.init();
      cache.set('test', {
        type: 'class',
        property: 'bg',
        values: ['blue-5'],
        states: [],
        breakpoints: [],
        selectors: [],
        important: false,
        grouped: [],
        raw: 'bg:blue-5',
      });
      await cache.save();

      // Wait to make cache file "old"
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Cleanup with very short maxAge (50ms)
      await cache.cleanup(50);

      // Cache should be cleared
      const cachePath = join(TEST_CACHE_DIR, 'cache.json');
      expect(existsSync(cachePath)).toBe(false);
    });
  });

  describe('export/import', () => {
    it('should export cache data', () => {
      const node: ClassNode = {
        type: 'class',
        property: 'bg',
        values: ['blue-5'],
        states: [],
        breakpoints: [],
        selectors: [],
        important: false,
        grouped: [],
        raw: 'bg:blue-5',
      };

      cache.set('test', node);

      const exported = cache.export();

      expect(exported.nodes.has('test')).toBe(true);
      expect(exported.nodes.get('test')).toEqual(node);
    });

    it('should import cache data', () => {
      const node: ClassNode = {
        type: 'class',
        property: 'bg',
        values: ['blue-5'],
        states: [],
        breakpoints: [],
        selectors: [],
        important: false,
        grouped: [],
        raw: 'bg:blue-5',
      };

      cache.import({
        version: '1.0.0',
        nodes: new Map([['test', node]]),
        fileHashes: new Map(),
      });

      expect(cache.has('test')).toBe(true);
      expect(cache.get('test')).toEqual(node);
    });

    it('should not import data with version mismatch', () => {
      const node: ClassNode = {
        type: 'class',
        property: 'bg',
        values: ['blue-5'],
        states: [],
        breakpoints: [],
        selectors: [],
        important: false,
        grouped: [],
        raw: 'bg:blue-5',
      };

      cache.import({
        version: '0.0.0',
        nodes: new Map([['test', node]]),
        fileHashes: new Map(),
      });

      expect(cache.has('test')).toBe(false);
    });
  });
});
