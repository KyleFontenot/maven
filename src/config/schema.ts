import { z } from 'zod';

/**
 * Configuration schema for Maven
 */
export const configSchema = z.object({
  /** Glob patterns for files to scan for class names */
  content: z.array(z.string()).default([]),

  /** Output CSS file path (optional, mainly for CLI) */
  output: z.string().optional(),

  /** Root directory for resolving paths */
  root: z.string().optional(),

  /** Development mode flag */
  isDev: z.boolean().default(false),

  /** Design tokens library configuration */
  openProps: z
    .object({
      /** Enable design tokens integration */
      enabled: z.boolean().default(true),
      /** Auto-import CSS files */
      autoImport: z.boolean().default(true),
      /** Which props library to use: 'open-props' or 'attuned-props' */
      library: z.enum(['open-props', 'attuned-props']).default('open-props'),
      /** Enable attuned-props recursive-colors module (only for attuned-props) */
      recursiveColors: z.boolean().default(false),
      /** Custom token overrides */
      customTokens: z.record(z.string()).optional(),
    })
    .default({}),

  /** Responsive breakpoints */
  breakpoints: z
    .record(z.string())
    .default({
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
    }),

  /** Custom color aliases */
  colors: z.record(z.string()).optional(),

  /** Custom utility shortcuts */
  utilities: z.record(z.string()).optional(),

  /** Enable CSS layers (@layer) */
  layers: z.boolean().default(true),

  /** Minify output CSS */
  minify: z.boolean().default(false),

  /** Generate source maps */
  sourcemap: z.boolean().default(false),

  /** Cache configuration */
  cache: z
    .object({
      enabled: z.boolean().default(true),
      directory: z.string().optional(),
    })
    .optional(),
});

/**
 * Inferred TypeScript type from the schema
 */
export type Config = z.infer<typeof configSchema>;

/**
 * Helper function to define config with type safety
 */
export function defineConfig(config: Partial<Config>): Partial<Config> {
  return config;
}
