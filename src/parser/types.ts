/**
 * Token types for the lexer/tokenizer
 */
export enum TokenType {
  PROPERTY = 'PROPERTY',
  VALUE = 'VALUE',
  SEPARATOR = 'SEPARATOR',
  PIPE = 'PIPE',
  STATE = 'STATE',
  BREAKPOINT = 'BREAKPOINT',
  SELECTOR = 'SELECTOR',
  GROUP_START = 'GROUP_START',
  GROUP_END = 'GROUP_END',
  SEMICOLON = 'SEMICOLON',
  IMPORTANT = 'IMPORTANT',
}

/**
 * Token interface representing a lexical token
 */
export interface Token {
  type: TokenType;
  value: string;
  position: number;
}

/**
 * AST Node representing a parsed class utility
 */
export interface ClassNode {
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

/**
 * Parse result containing either a valid node or error
 */
export type ParseResult =
  | { success: true; node: ClassNode }
  | { success: false; error: ParseError };

/**
 * Custom parse error with additional context
 */
export class ParseError extends Error {
  constructor(
    message: string,
    public className: string,
    public position?: number,
    public suggestion?: string
  ) {
    super(message);
    this.name = 'ParseError';
  }

  format(): string {
    let output = `Error: ${this.message}\n`;
    output += `  Class: ${this.className}\n`;
    if (this.position !== undefined) {
      output += `  Position: ${this.position}\n`;
    }
    if (this.suggestion) {
      output += `  Suggestion: ${this.suggestion}`;
    }
    return output.trim();
  }
}
