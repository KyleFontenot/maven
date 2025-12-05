import { ClassNode, Token, TokenType, ParseError, ParseResult } from './types.js';
import { tokenize, classifyValue } from './tokenizer.js';

/**
 * Parser state for state machine
 */
type ParserState =
  | 'INITIAL'
  | 'PROPERTY'
  | 'EXPECT_SEPARATOR'
  | 'VALUE'
  | 'AFTER_VALUE'
  | 'STATE'
  | 'GROUP';

/**
 * Parse a class name string into an AST node
 *
 * @param className - The class name to parse
 * @returns ParseResult with either success (ClassNode) or failure (error)
 *
 * @example
 * ```ts
 * parse('bg:blue-5')
 * // Returns: {
 * //   success: true,
 * //   node: {
 * //     type: 'class',
 * //     property: 'bg',
 * //     values: ['blue-5'],
 * //     states: [],
 * //     breakpoints: [],
 * //     selectors: [],
 * //     important: false,
 * //     grouped: [],
 * //     raw: 'bg:blue-5'
 * //   }
 * // }
 * ```
 */
export function parse(className: string): ParseResult {
  try {
    const tokens = tokenize(className);
    const node = parseTokens(tokens, className);
    return { success: true, node };
  } catch (error) {
    if (error instanceof ParseError) {
      return { success: false, error };
    }
    return {
      success: false,
      error: new ParseError(
        error instanceof Error ? error.message : 'Unknown parse error',
        className
      ),
    };
  }
}

/**
 * Parse tokens into a ClassNode
 * This is the main parsing logic with state machine
 */
function parseTokens(tokens: Token[], className: string): ClassNode {
  // Handle grouped syntax: {font:20;bg:blue}:hover
  if (tokens[0]?.type === TokenType.GROUP_START) {
    return parseGroupedSyntax(tokens, className);
  }

  const node: ClassNode = {
    type: 'class',
    property: '',
    values: [],
    states: [],
    breakpoints: [],
    selectors: [],
    important: false,
    grouped: [],
    raw: className,
  };

  let state: ParserState = 'INITIAL';
  let i = 0;

  while (i < tokens.length) {
    const token = tokens[i];
    if (!token) break;

    switch (state) {
      case 'INITIAL':
        if (token.type === TokenType.VALUE) {
          // Classify as property or value
          const classification = classifyValue(token.value);
          if (classification === 'property') {
            node.property = token.value;
            state = 'EXPECT_SEPARATOR';
          } else {
            // Single-word utility like "flex", "block", "absolute"
            node.property = token.value;
            state = 'AFTER_VALUE';
          }
        } else if (token.type === TokenType.BREAKPOINT) {
          node.breakpoints.push(token.value.slice(1)); // Remove @
        } else if (token.type === TokenType.SELECTOR) {
          node.selectors.push(token.value);
        } else {
          throw new ParseError(
            `Unexpected token ${token.type} at start`,
            className,
            token.position,
            'Class should start with a property name'
          );
        }
        break;

      case 'EXPECT_SEPARATOR':
        if (token.type === TokenType.SEPARATOR) {
          state = 'VALUE';
        } else if (token.type === TokenType.BREAKPOINT) {
          node.breakpoints.push(token.value.slice(1));
        } else if (token.type === TokenType.SELECTOR) {
          node.selectors.push(token.value);
        } else if (token.type === TokenType.IMPORTANT) {
          node.important = true;
        } else {
          throw new ParseError(
            `Expected separator, got ${token.type}`,
            className,
            token.position,
            'Use ":" to separate property and value'
          );
        }
        break;

      case 'VALUE':
        if (token.type === TokenType.VALUE) {
          node.values.push(token.value);
          state = 'AFTER_VALUE';
        } else {
          throw new ParseError(
            `Expected value, got ${token.type}`,
            className,
            token.position,
            'Provide a value after ":"'
          );
        }
        break;

      case 'AFTER_VALUE':
        if (token.type === TokenType.PIPE) {
          // Multi-value: p:4|8
          state = 'VALUE';
        } else if (token.type === TokenType.SEPARATOR) {
          // Could be state modifier: bg:blue:hover
          const nextToken = tokens[i + 1];
          if (nextToken?.type === TokenType.VALUE) {
            const classification = classifyValue(nextToken.value);
            if (classification === 'state') {
              state = 'STATE';
            } else {
              throw new ParseError(
                `Unexpected value after separator`,
                className,
                nextToken.position,
                'Did you mean to use a state like ":hover"?'
              );
            }
          }
        } else if (token.type === TokenType.BREAKPOINT) {
          node.breakpoints.push(token.value.slice(1));
        } else if (token.type === TokenType.SELECTOR) {
          node.selectors.push(token.value);
        } else if (token.type === TokenType.IMPORTANT) {
          node.important = true;
        }
        break;

      case 'STATE':
        if (token.type === TokenType.VALUE) {
          node.states.push(token.value);
          state = 'AFTER_VALUE';
        }
        break;
    }

    i++;
  }

  // Validate that we have at least a property
  if (!node.property) {
    throw new ParseError(
      'Invalid class name: no property found',
      className,
      0,
      'Class should have a property like "bg", "font", etc.'
    );
  }

  return node;
}

/**
 * Parse grouped syntax: {font:20;bg:blue}:hover@md
 */
function parseGroupedSyntax(tokens: Token[], className: string): ClassNode {
  const node: ClassNode = {
    type: 'class',
    property: 'group',
    values: [],
    states: [],
    breakpoints: [],
    selectors: [],
    important: false,
    grouped: [],
    raw: className,
  };

  // Find the matching closing brace
  let depth = 0;
  let groupEndIndex = -1;

  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i]!.type === TokenType.GROUP_START) {
      depth++;
    } else if (tokens[i]!.type === TokenType.GROUP_END) {
      depth--;
      if (depth === 0) {
        groupEndIndex = i;
        break;
      }
    }
  }

  if (groupEndIndex === -1) {
    throw new ParseError(
      'Unmatched group delimiter',
      className,
      0,
      'Make sure to close { with }'
    );
  }

  // Extract tokens inside the group
  const groupTokens = tokens.slice(1, groupEndIndex);

  // Split by semicolons to get individual class definitions
  const classGroups: Token[][] = [];
  let currentGroup: Token[] = [];

  for (const token of groupTokens) {
    if (token.type === TokenType.SEMICOLON) {
      if (currentGroup.length > 0) {
        classGroups.push(currentGroup);
        currentGroup = [];
      }
    } else {
      currentGroup.push(token);
    }
  }

  // Don't forget the last group
  if (currentGroup.length > 0) {
    classGroups.push(currentGroup);
  }

  // Parse each grouped class
  for (const group of classGroups) {
    // Reconstruct class name from tokens
    const groupClassName = group.map((t) => t.value).join('');
    const parsed = parseTokens(group, groupClassName);
    if (parsed) {
      node.grouped.push(parsed);
    }
  }

  // Parse modifiers after the closing brace (states, breakpoints)
  const afterGroupTokens = tokens.slice(groupEndIndex + 1);
  for (const token of afterGroupTokens) {
    if (token.type === TokenType.SEPARATOR) {
      // Expect state next
      continue;
    } else if (token.type === TokenType.VALUE && classifyValue(token.value) === 'state') {
      node.states.push(token.value);
    } else if (token.type === TokenType.BREAKPOINT) {
      node.breakpoints.push(token.value.slice(1));
    } else if (token.type === TokenType.SELECTOR) {
      node.selectors.push(token.value);
    } else if (token.type === TokenType.IMPORTANT) {
      node.important = true;
    }
  }

  return node;
}
