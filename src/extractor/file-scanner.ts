import fg from 'fast-glob';
import { shouldScanFile } from './patterns.js';

/**
 * File scanner - Scans directories for files matching patterns
 */
export class FileScanner {
  /**
   * Scan files matching the given glob patterns
   *
   * @param patterns - Glob patterns to match
   * @param options - Additional options
   * @returns Array of absolute file paths
   */
  async scan(
    patterns: string[],
    options: {
      cwd?: string;
      ignore?: string[];
    } = {}
  ): Promise<string[]> {
    const { cwd = process.cwd(), ignore = [] } = options;

    const defaultIgnore = [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/.git/**',
      '**/coverage/**',
      '**/.next/**',
      '**/.nuxt/**',
      '**/.vite/**',
    ];

    const files = await fg(patterns, {
      cwd,
      absolute: true,
      ignore: [...defaultIgnore, ...ignore],
      followSymbolicLinks: false,
      onlyFiles: true,
    });

    // Filter files that we can actually scan
    return files.filter(shouldScanFile);
  }

  /**
   * Watch files for changes
   * Returns a cleanup function
   */
  watch(
    patterns: string[],
    onChange: (changedFile: string) => void,
    options: {
      cwd?: string;
      ignore?: string[];
    } = {}
  ): () => void {

    // Use fast-glob's built-in stream for watching
    // Note: In production, you'd want to use chokidar for proper file watching
    // This is a simplified version
    let interval: NodeJS.Timeout;

    const knownFiles = new Set<string>();
    const knownMtimes = new Map<string, number>();

    const checkFiles = async () => {
      const files = await this.scan(patterns, options);

      for (const file of files) {
        try {
          const fs = await import('fs/promises');
          const stats = await fs.stat(file);
          const mtime = stats.mtimeMs;

          if (knownFiles.has(file)) {
            const prevMtime = knownMtimes.get(file);
            if (prevMtime && mtime > prevMtime) {
              onChange(file);
            }
          } else {
            knownFiles.add(file);
          }

          knownMtimes.set(file, mtime);
        } catch (err) {
          // File might have been deleted
          if (knownFiles.has(file)) {
            knownFiles.delete(file);
            knownMtimes.delete(file);
          }
        }
      }
    };

    // Initial scan
    checkFiles();

    // Check every 100ms (in production, use proper file watcher)
    interval = setInterval(checkFiles, 100);

    return () => {
      clearInterval(interval);
    };
  }
}
