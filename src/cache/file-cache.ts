import { createHash } from 'crypto';
import { readFile, writeFile, mkdir, stat, rm } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import type { ClassNode } from '../parser/types.js';

/**
 * File-based cache for parsed class nodes
 */
export class FileCache {
  private cacheDir: string;
  private enabled: boolean;
  private version: string = '1.0.0';
  private memoryCache: Map<string, ClassNode> = new Map();
  private fileHashes: Map<string, string> = new Map();

  constructor(cacheDir: string = 'node_modules/.cache/maven', enabled = true) {
    this.cacheDir = cacheDir;
    this.enabled = enabled;
  }

  /**
   * Initialize cache directory
   */
  async init(): Promise<void> {
    if (!this.enabled) return;

    try {
      if (!existsSync(this.cacheDir)) {
        await mkdir(this.cacheDir, { recursive: true });
      }
    } catch (error) {
      console.warn('Failed to initialize cache directory:', error);
      this.enabled = false;
    }
  }

  /**
   * Load cache from disk
   */
  async load(): Promise<void> {
    if (!this.enabled) return;

    try {
      const cachePath = join(this.cacheDir, 'cache.json');

      if (!existsSync(cachePath)) {
        return;
      }

      const content = await readFile(cachePath, 'utf-8');
      const data = JSON.parse(content) as {
        version: string;
        timestamp: number;
        nodes: Array<[string, ClassNode]>;
        fileHashes: Array<[string, string]>;
      };

      // Invalidate cache if version mismatch
      if (data.version !== this.version) {
        await this.clear();
        return;
      }

      // Load into memory
      this.memoryCache = new Map(data.nodes);
      this.fileHashes = new Map(data.fileHashes);
    } catch (error) {
      console.warn('Failed to load cache:', error);
      await this.clear();
    }
  }

  /**
   * Save cache to disk
   */
  async save(): Promise<void> {
    if (!this.enabled) return;

    try {
      await this.init();

      const data = {
        version: this.version,
        timestamp: Date.now(),
        nodes: Array.from(this.memoryCache.entries()),
        fileHashes: Array.from(this.fileHashes.entries()),
      };

      const cachePath = join(this.cacheDir, 'cache.json');
      await writeFile(cachePath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
      console.warn('Failed to save cache:', error);
    }
  }

  /**
   * Get a cached class node
   */
  get(className: string): ClassNode | undefined {
    if (!this.enabled) return undefined;
    return this.memoryCache.get(className);
  }

  /**
   * Set a class node in cache
   */
  set(className: string, node: ClassNode): void {
    if (!this.enabled) return;
    this.memoryCache.set(className, node);
  }

  /**
   * Check if a class is cached
   */
  has(className: string): boolean {
    if (!this.enabled) return false;
    return this.memoryCache.has(className);
  }

  /**
   * Get hash of a file's content
   */
  async getFileHash(filePath: string): Promise<string> {
    try {
      const content = await readFile(filePath, 'utf-8');
      return createHash('sha256').update(content).digest('hex');
    } catch (error) {
      return '';
    }
  }

  /**
   * Check if a file has changed since last cache
   */
  async hasFileChanged(filePath: string): Promise<boolean> {
    if (!this.enabled) return true;

    const cachedHash = this.fileHashes.get(filePath);
    if (!cachedHash) return true;

    const currentHash = await this.getFileHash(filePath);
    return currentHash !== cachedHash;
  }

  /**
   * Update file hash in cache
   */
  async updateFileHash(filePath: string): Promise<void> {
    if (!this.enabled) return;

    const hash = await this.getFileHash(filePath);
    this.fileHashes.set(filePath, hash);
  }

  /**
   * Clear all cache
   */
  async clear(): Promise<void> {
    this.memoryCache.clear();
    this.fileHashes.clear();

    if (!this.enabled) return;

    try {
      const cachePath = join(this.cacheDir, 'cache.json');
      if (existsSync(cachePath)) {
        await rm(cachePath);
      }
    } catch (error) {
      console.warn('Failed to clear cache:', error);
    }
  }

  /**
   * Get cache statistics
   */
  getStats(): {
    enabled: boolean;
    cacheSize: number;
    filesTracked: number;
    cacheDir: string;
  } {
    return {
      enabled: this.enabled,
      cacheSize: this.memoryCache.size,
      filesTracked: this.fileHashes.size,
      cacheDir: this.cacheDir,
    };
  }

  /**
   * Invalidate cache entries for specific files
   */
  async invalidateFiles(filePaths: string[]): Promise<void> {
    if (!this.enabled) return;

    for (const filePath of filePaths) {
      this.fileHashes.delete(filePath);
    }
  }

  /**
   * Clean up old cache entries
   */
  async cleanup(maxAge: number = 7 * 24 * 60 * 60 * 1000): Promise<void> {
    if (!this.enabled) return;

    try {
      const cachePath = join(this.cacheDir, 'cache.json');

      if (!existsSync(cachePath)) {
        return;
      }

      const stats = await stat(cachePath);
      const age = Date.now() - stats.mtimeMs;

      if (age > maxAge) {
        await this.clear();
      }
    } catch (error) {
      console.warn('Failed to cleanup cache:', error);
    }
  }

  /**
   * Export cache data
   */
  export(): {
    version: string;
    nodes: Map<string, ClassNode>;
    fileHashes: Map<string, string>;
  } {
    return {
      version: this.version,
      nodes: new Map(this.memoryCache),
      fileHashes: new Map(this.fileHashes),
    };
  }

  /**
   * Import cache data
   */
  import(data: {
    version: string;
    nodes: Map<string, ClassNode>;
    fileHashes: Map<string, string>;
  }): void {
    if (data.version === this.version) {
      this.memoryCache = new Map(data.nodes);
      this.fileHashes = new Map(data.fileHashes);
    }
  }
}
