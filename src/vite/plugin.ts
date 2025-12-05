import type { Plugin } from 'vite';
import { CSSEngine } from '../core/engine.js';
import type { Config } from '../config/schema.js';
import pc from 'picocolors';
import {
  detectFramework,
  getFrameworkPreset,
  validateContentPatterns,
} from './framework-detection.js';

/**
 * Virtual module ID for the generated CSS
 */
const VIRTUAL_MODULE_ID = 'virtual:maven.css';
const RESOLVED_VIRTUAL_MODULE_ID = '\0' + VIRTUAL_MODULE_ID;

/**
 * Maven Vite plugin
 *
 * @param userConfig - Partial configuration
 * @returns Vite plugin
 *
 * @example
 * ```ts
 * // vite.config.ts
 * import { defineConfig } from 'vite';
 * import maven from 'maven/vite';
 *
 * export default defineConfig({
 *   plugins: [
 *     maven({
 *       content: ['./src/**\/*.{ts,tsx,html}'],
 *     }),
 *   ],
 * });
 * ```
 */
export default function maven(userConfig: Partial<Config> = {}): Plugin {
  let engine: CSSEngine;
  let buildStartTime: number;

  return {
    name: 'maven',
    enforce: 'pre',

    configResolved(config) {
      // Detect framework
      const framework = detectFramework(config.root);
      const preset = getFrameworkPreset(framework);

      // Use framework preset if no content patterns provided
      let content = userConfig.content;
      if (!content || content.length === 0) {
        content = preset.contentPatterns;
        if (config.mode === 'development' && framework !== 'unknown') {
          console.log(
            pc.cyan('⚡') +
              pc.bold(' Maven') +
              ` detected ${pc.green(framework)} - using preset content patterns`
          );
        }
      }

      // Validate content patterns
      if (content && content.length > 0) {
        const validation = validateContentPatterns(content, framework, config.root);
        if (validation.warnings.length > 0 && config.mode === 'development') {
          console.log(pc.yellow('⚠') + pc.bold(' Maven warnings:'));
          validation.warnings.forEach((warning) => {
            console.log(pc.yellow(`  - ${warning}`));
          });
        }
      }

      // Initialize engine with merged config
      engine = new CSSEngine({
        ...userConfig,
        content: content || [],
        root: config.root,
        isDev: config.mode === 'development',
        minify: config.mode === 'production',
      });

      // Log configuration
      if (config.mode === 'development') {
        console.log(
          pc.cyan('⚡') + pc.bold(' Maven') + ' initialized with content patterns:'
        );
        engine.getConfig().content.forEach((pattern) => {
          console.log(pc.dim(`  - ${pattern}`));
        });
      }
    },

    async buildStart() {
      buildStartTime = Date.now();
      console.log(pc.cyan('⚡') + pc.bold(' Maven') + ' building...');

      await engine.build();

      const stats = engine.getStats();
      const duration = Date.now() - buildStartTime;

      console.log(
        pc.green('✓') +
          pc.bold(' Maven') +
          ` built in ${pc.cyan(duration + 'ms')}\n` +
          pc.dim(`  Classes: ${stats.uniqueClasses} | Size: ${(stats.cssSize / 1024).toFixed(2)}KB`)
      );
    },

    resolveId(id) {
      if (id === VIRTUAL_MODULE_ID) {
        return RESOLVED_VIRTUAL_MODULE_ID;
      }
      return null;
    },

    load(id) {
      if (id === RESOLVED_VIRTUAL_MODULE_ID) {
        const css = engine.getCSS();
        return {
          code: css,
          map: null,
        };
      }
      return null;
    },

    configureServer(_server) {
      // Log server start
      console.log(
        pc.cyan('⚡') +
          pc.bold(' Maven') +
          ' dev server started with HMR\n' +
          pc.dim('  Import with: ') +
          pc.yellow(`import '${VIRTUAL_MODULE_ID}'`)
      );
    },

    async handleHotUpdate({ file, server }) {
      // Check if this file should trigger a CSS update
      if (engine.shouldWatch(file)) {
        console.log(pc.cyan('⚡') + pc.dim(` Maven updating from ${file.split('/').pop()}`));

        const updateStart = Date.now();

        // Update CSS for this file
        await engine.updateFile(file);

        const duration = Date.now() - updateStart;
        const stats = engine.getStats();

        console.log(
          pc.green('✓') +
            pc.dim(` Updated in ${duration}ms`) +
            pc.dim(` (${stats.uniqueClasses} classes)`)
        );

        // Find the virtual CSS module
        const cssModule = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_MODULE_ID);

        if (cssModule) {
          // Invalidate the module to trigger HMR
          server.moduleGraph.invalidateModule(cssModule);

          // Return the module to trigger HMR update
          return [cssModule];
        }
      }

      // Return empty array to not block other HMR handlers
      return [];
    },

    // Build hook for production
    async generateBundle() {
      // In production, we can optionally write the CSS to a separate file
      const config = engine.getConfig();

      if (config.output) {
        const css = engine.getCSS();

        // Add CSS file to bundle
        this.emitFile({
          type: 'asset',
          fileName: config.output,
          source: css,
        });
      }
    },
  };
}

/**
 * Helper function for better TypeScript support
 */
export function defineConfig(config: Partial<Config>): Partial<Config> {
  return config;
}
