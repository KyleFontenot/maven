import { readFile } from 'fs/promises';
import { CLASS_PATTERNS, getFileType } from './patterns.js';

/**
 * Class extractor - Extracts class names from file content
 */
export class ClassExtractor {
  /**
   * Extract class names from a string of content
   *
   * @param content - File content
   * @param filePath - File path (used to determine file type)
   * @returns Set of unique class names
   */
  extractFromContent(content: string, filePath: string): Set<string> {
    const classes = new Set<string>();
    const fileType = getFileType(filePath);

    if (!fileType) {
      return classes;
    }

    const patterns = CLASS_PATTERNS[fileType];

    for (const pattern of patterns) {
      // Reset regex lastIndex
      pattern.lastIndex = 0;

      let match;
      while ((match = pattern.exec(content)) !== null) {
        // Get the captured group (the class string)
        const classString = match[1];

        if (classString) {
          // Split by whitespace, but preserve grouped syntax (inside {})
          const individualClasses = this.splitClassString(classString);

          for (const cls of individualClasses) {
            const trimmed = cls.trim();
            if (trimmed && this.isValidClassName(trimmed)) {
              classes.add(trimmed);
            }
          }
        }
      }
    }

    return classes;
  }

  /**
   * Extract class names from a file
   *
   * @param filePath - Path to the file
   * @returns Set of unique class names
   */
  async extractFromFile(filePath: string): Promise<Set<string>> {
    try {
      const content = await readFile(filePath, 'utf-8');
      return this.extractFromContent(content, filePath);
    } catch (error) {
      console.error(`Failed to read file ${filePath}:`, error);
      return new Set();
    }
  }

  /**
   * Extract class names from multiple files
   *
   * @param filePaths - Array of file paths
   * @returns Set of unique class names across all files
   */
  async extractFromFiles(filePaths: string[]): Promise<Set<string>> {
    const allClasses = new Set<string>();

    // Process files in parallel for better performance
    const results = await Promise.all(filePaths.map((path) => this.extractFromFile(path)));

    for (const classes of results) {
      for (const cls of classes) {
        allClasses.add(cls);
      }
    }

    return allClasses;
  }

  /**
   * Split class string by whitespace while preserving grouped syntax
   * Grouped syntax like {bg:blue;text:white}:hover should stay together
   */
  private splitClassString(classString: string): string[] {
    const classes: string[] = [];
    let current = '';
    let depth = 0;

    for (let i = 0; i < classString.length; i++) {
      const char = classString[i];

      if (char === '{') {
        depth++;
        current += char;
      } else if (char === '}') {
        depth--;
        current += char;
      } else if (char === ' ' && depth === 0) {
        // Split on space only if we're not inside braces
        if (current.trim()) {
          classes.push(current.trim());
        }
        current = '';
      } else {
        current += char;
      }
    }

    // Don't forget the last class
    if (current.trim()) {
      classes.push(current.trim());
    }

    return classes;
  }

  /**
   * Validate if a string looks like a valid class name
   * Filters out obvious false positives
   */
  private isValidClassName(className: string): boolean {
    // Must not be empty
    if (!className || className.length === 0) {
      return false;
    }

    // Must not be too long (likely not a class name)
    if (className.length > 200) {
      return false;
    }

    // Must contain at least one letter or number
    if (!/[a-z0-9]/i.test(className)) {
      return false;
    }

    // Filter out common false positives
    const falsePositives = [
      'string',
      'number',
      'boolean',
      'object',
      'function',
      'undefined',
      'null',
      'true',
      'false',
      'const',
      'let',
      'var',
      'if',
      'else',
      'return',
      'for',
      'while',
      'class',
      'extends',
      'import',
      'export',
      'default',
      'async',
      'await',
    ];

    if (falsePositives.includes(className.toLowerCase())) {
      return false;
    }

    // Should contain at least one of our syntax characters or be a simple utility
    const hasValidSyntax =
      className.includes(':') ||
      className.includes('@') ||
      className.includes('{') ||
      className.includes('|') ||
      className.includes('_') ||
      className.includes('>') ||
      /^[a-z-]+$/i.test(className); // Simple word utilities like 'flex', 'block'

    return hasValidSyntax;
  }
}
