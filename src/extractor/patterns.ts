/**
 * Regex patterns for extracting class names from different file types
 */

/**
 * File type enum
 */
export enum FileType {
  HTML = 'html',
  JSX = 'jsx',
  TSX = 'tsx',
  VUE = 'vue',
  SVELTE = 'svelte',
  JS = 'js',
  TS = 'ts',
}

/**
 * Regex patterns for extracting class names
 * These are intentionally broad to catch most cases
 */
export const CLASS_PATTERNS: Record<FileType, RegExp[]> = {
  [FileType.HTML]: [
    // Standard class attribute
    /class="([^"]+)"/g,
    /class='([^']+)'/g,
  ],

  [FileType.JSX]: [
    // className attribute
    /className="([^"]+)"/g,
    /className='([^']+)'/g,
    // className with template literals
    /className={`([^`]+)`}/g,
    // className with expressions (capture string literals)
    /className={\s*["']([^"']+)["']\s*}/g,
  ],

  [FileType.TSX]: [
    // Same as JSX
    /className="([^"]+)"/g,
    /className='([^']+)'/g,
    /className={`([^`]+)`}/g,
    /className={\s*["']([^"']+)["']\s*}/g,
  ],

  [FileType.VUE]: [
    // Standard class attribute
    /class="([^"]+)"/g,
    /class='([^']+)'/g,
    // Vue :class binding with string
    /:class="'([^']+)'"/g,
    /:class='([^']+)'/g,
    // v-bind:class
    /v-bind:class="'([^']+)'"/g,
  ],

  [FileType.SVELTE]: [
    // Standard class attribute
    /class="([^"]+)"/g,
    /class='([^']+)'/g,
    // Svelte class: directive
    /class:([a-z0-9-:@_|{}]+)(?:=|>|\s|\/)/gi,
  ],

  [FileType.JS]: [
    // String literals that might contain class names
    /["']([a-z0-9-:@_|{};]+\s+[a-z0-9-:@_|{};]+)["']/gi,
    // classList.add, setAttribute calls
    /classList\.add\(["']([^"']+)["']\)/g,
    /setAttribute\(\s*["']class["']\s*,\s*["']([^"']+)["']\s*\)/g,
  ],

  [FileType.TS]: [
    // Same as JS
    /["']([a-z0-9-:@_|{};]+\s+[a-z0-9-:@_|{};]+)["']/gi,
    /classList\.add\(["']([^"']+)["']\)/g,
    /setAttribute\(\s*["']class["']\s*,\s*["']([^"']+)["']\s*\)/g,
  ],
};

/**
 * Determine file type from extension
 */
export function getFileType(filePath: string): FileType | null {
  const ext = filePath.split('.').pop()?.toLowerCase();

  switch (ext) {
    case 'html':
    case 'htm':
      return FileType.HTML;
    case 'jsx':
      return FileType.JSX;
    case 'tsx':
      return FileType.TSX;
    case 'vue':
      return FileType.VUE;
    case 'svelte':
      return FileType.SVELTE;
    case 'js':
    case 'mjs':
    case 'cjs':
      return FileType.JS;
    case 'ts':
    case 'mts':
    case 'cts':
      return FileType.TS;
    default:
      return null;
  }
}

/**
 * Check if a file should be scanned based on extension
 */
export function shouldScanFile(filePath: string): boolean {
  return getFileType(filePath) !== null;
}
