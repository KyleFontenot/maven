/**
 * Maven - Build-time CSS framework with Master CSS syntax and design tokens integration
 */

// Core types
export type { ClassNode, Token, ParseResult } from './parser/types.js';
export { TokenType, ParseError } from './parser/types.js';

// Parser
export { tokenize } from './parser/tokenizer.js';
export { parse } from './parser/parser.js';

// Generator
export { CSSGenerator } from './generator/css-generator.js';
export { PropertyResolver } from './generator/property-resolver.js';
export {
  buildSelector,
  escapeClassName,
  generateGroupClassName,
} from './generator/selector-builder.js';

// Extractor
export { FileScanner } from './extractor/file-scanner.js';
export { ClassExtractor } from './extractor/class-extractor.js';
export { getFileType, shouldScanFile, FileType } from './extractor/patterns.js';

// Open Props
export { OpenPropsMapper } from './open-props/mapper.js';
export { isOpenPropsToken, getOpenPropsVariable, OPEN_PROPS_TOKENS } from './open-props/tokens.js';

// Config
export type { Config } from './config/schema.js';
export { configSchema, defineConfig } from './config/schema.js';

// Optimizer
export { CSSOptimizer } from './optimizer/css-optimizer.js';

// Cache
export { FileCache } from './cache/file-cache.js';

// Core engine
export { CSSEngine } from './core/engine.js';
