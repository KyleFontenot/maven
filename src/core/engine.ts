import { FileScanner } from '../extractor/file-scanner.js';
import { ClassExtractor } from '../extractor/class-extractor.js';
import { parse } from '../parser/parser.js';
import { CSSGenerator } from '../generator/css-generator.js';
import { OpenPropsMapper } from '../open-props/mapper.js';
import { CSSOptimizer } from '../optimizer/css-optimizer.js';
import { FileCache } from '../cache/file-cache.js';
import { configSchema, type Config } from '../config/schema.js';
import type { ClassNode } from '../parser/types.js';

/**
 * Maven CSS Engine - Main orchestrator for the framework
 */
export class CSSEngine {
  private config: Config;
  private scanner: FileScanner;
  private extractor: ClassExtractor;
  private generator: CSSGenerator;
  private mapper: OpenPropsMapper;
  private optimizer: CSSOptimizer;
  private cache: FileCache;

  // In-memory cache
  private classNodes: Map<string, ClassNode> = new Map();
  private generatedCSS: string = '';
  private cacheInitialized: boolean = false;

  constructor(userConfig: Partial<Config> = {}) {
    // Validate and merge with defaults
    this.config = configSchema.parse(userConfig);

    // Initialize components
    this.scanner = new FileScanner();
    this.extractor = new ClassExtractor();

    // Initialize design tokens mapper (open-props or attuned-props)
    this.mapper = new OpenPropsMapper(
      this.config.openProps.enabled,
      this.config.openProps.customTokens,
      this.config.openProps.library
    );

    // Initialize CSS generator with Open Props mapper
    this.generator = new CSSGenerator(this.config, (property, value) =>
      this.mapper.mapValue(property, value)
    );

    // Initialize optimizer
    this.optimizer = new CSSOptimizer(this.config.minify);

    // Initialize file cache
    const cacheEnabled = this.config.cache?.enabled ?? true;
    const cacheDir = this.config.cache?.directory || 'node_modules/.cache/maven';
    this.cache = new FileCache(cacheDir, cacheEnabled);
  }

  /**
   * Build CSS from all content files
   */
  async build(): Promise<void> {
    // Initialize cache on first build
    if (!this.cacheInitialized) {
      await this.cache.init();
      await this.cache.load();
      this.cacheInitialized = true;
    }

    // Scan files
    const files = await this.scanner.scan(this.config.content, {
      cwd: this.config.root,
    });

    // Check which files have changed
    const changedFiles: string[] = [];
    for (const file of files) {
      if (await this.cache.hasFileChanged(file)) {
        changedFiles.push(file);
      }
    }

    // If no files changed and we have cached nodes, use cache
    if (changedFiles.length === 0 && this.cache.getStats().cacheSize > 0) {
      // Load from cache
      const cached = this.cache.export();
      this.classNodes = cached.nodes;

      // Generate CSS from cached nodes
      const nodes = Array.from(this.classNodes.values());
      const css = this.generator.generateCSS(nodes);
      this.generatedCSS = this.optimizer.optimize(css);
      return;
    }

    // Extract class names (only from changed files if incremental)
    const classNames =
      changedFiles.length > 0 && changedFiles.length < files.length
        ? await this.extractor.extractFromFiles(changedFiles)
        : await this.extractor.extractFromFiles(files);

    // Parse and generate CSS
    await this.processClassNames(classNames);

    // Update file hashes
    for (const file of files) {
      await this.cache.updateFileHash(file);
    }

    // Save cache
    await this.cache.save();
  }

  /**
   * Process a set of class names
   */
  private async processClassNames(classNames: Set<string>): Promise<void> {
    const nodes: ClassNode[] = [];

    for (const className of classNames) {
      // Check memory cache first
      if (this.classNodes.has(className)) {
        nodes.push(this.classNodes.get(className)!);
        continue;
      }

      // Check file cache
      const cachedNode = this.cache.get(className);
      if (cachedNode) {
        this.classNodes.set(className, cachedNode);
        nodes.push(cachedNode);
        continue;
      }

      // Parse the class name
      const result = parse(className);

      if (result.success) {
        this.classNodes.set(className, result.node);
        this.cache.set(className, result.node);
        nodes.push(result.node);
      } else {
        // Log parse errors in dev mode
        if (this.config.isDev) {
          console.warn(`Failed to parse class: ${className}`, result.error.message);
        }
      }
    }

    // Generate CSS
    const css = this.generator.generateCSS(nodes);

    // Optimize CSS
    this.generatedCSS = this.optimizer.optimize(css);
  }

  /**
   * Update CSS for a single changed file
   * More efficient than full rebuild
   */
  async updateFile(filePath: string): Promise<void> {
    // Extract classes from this file
    const classNames = await this.extractor.extractFromFile(filePath);

    // Note: In a production implementation, we'd want to track which classes
    // came from which files to properly handle deletions. For now, we just
    // add any new classes found.
    await this.processClassNames(classNames);
  }

  /**
   * Get the generated CSS
   */
  getCSS(): string {
    return this.generatedCSS;
  }

  /**
   * Get the current config
   */
  getConfig(): Config {
    return this.config;
  }

  /**
   * Check if a file should be watched
   */
  shouldWatch(filePath: string): boolean {
    // Check if file matches any of our content patterns
    // This is a simplified check - in production you'd want proper glob matching
    for (const pattern of this.config.content) {
      const extension = pattern.split('.').pop();
      if (extension && filePath.endsWith(`.${extension}`)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Get statistics about the build
   */
  getStats(): {
    totalClasses: number;
    uniqueClasses: number;
    cssSize: number;
    cacheStats: {
      enabled: boolean;
      cacheSize: number;
      filesTracked: number;
      cacheDir: string;
    };
  } {
    return {
      totalClasses: this.classNodes.size,
      uniqueClasses: this.classNodes.size,
      cssSize: this.generatedCSS.length,
      cacheStats: this.cache.getStats(),
    };
  }

  /**
   * Get optimization statistics
   */
  getOptimizationStats(): {
    originalSize: number;
    optimizedSize: number;
    savings: number;
    savingsPercent: number;
  } | null {
    if (!this.config.minify) {
      return null;
    }

    // Generate unoptimized version for comparison
    const nodes = Array.from(this.classNodes.values());
    const unoptimized = this.generator.generateCSS(nodes);

    return this.optimizer.getStats(unoptimized, this.generatedCSS);
  }

  /**
   * Clear cache
   */
  async clearCache(): Promise<void> {
    this.classNodes.clear();
    this.generatedCSS = '';
    await this.cache.clear();
  }

  /**
   * Clean up old cache files
   */
  async cleanupCache(maxAge?: number): Promise<void> {
    await this.cache.cleanup(maxAge);
  }

  /**
   * Invalidate cache for specific files
   */
  async invalidateFiles(filePaths: string[]): Promise<void> {
    await this.cache.invalidateFiles(filePaths);
  }
}
