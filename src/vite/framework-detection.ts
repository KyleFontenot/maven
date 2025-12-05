import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

export type Framework = 'sveltekit' | 'react' | 'vue' | 'svelte' | 'unknown';

interface FrameworkPreset {
  framework: Framework;
  contentPatterns: string[];
}

/**
 * Detects the framework being used in the project
 */
export function detectFramework(root: string): Framework {
  const packageJsonPath = join(root, 'package.json');

  if (!existsSync(packageJsonPath)) {
    return 'unknown';
  }

  try {
    const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));
    const deps = {
      ...packageJson.dependencies,
      ...packageJson.devDependencies,
    };

    // Check for SvelteKit first (more specific than Svelte)
    if (deps['@sveltejs/kit']) {
      return 'sveltekit';
    }

    // Check for standalone Svelte
    if (deps['svelte']) {
      return 'svelte';
    }

    // Check for React
    if (deps['react']) {
      return 'react';
    }

    // Check for Vue
    if (deps['vue']) {
      return 'vue';
    }

    return 'unknown';
  } catch {
    return 'unknown';
  }
}

/**
 * Get default content patterns for a framework
 */
export function getFrameworkPreset(framework: Framework): FrameworkPreset {
  switch (framework) {
    case 'sveltekit':
      return {
        framework: 'sveltekit',
        contentPatterns: [
          './src/**/*.{svelte,ts,js}',
          './src/app.html', // SvelteKit's HTML template
        ],
      };

    case 'svelte':
      return {
        framework: 'svelte',
        contentPatterns: [
          './index.html',
          './src/**/*.{svelte,ts,js}',
        ],
      };

    case 'react':
      return {
        framework: 'react',
        contentPatterns: [
          './index.html',
          './src/**/*.{ts,tsx,js,jsx}',
        ],
      };

    case 'vue':
      return {
        framework: 'vue',
        contentPatterns: [
          './index.html',
          './src/**/*.{vue,ts,js}',
        ],
      };

    default:
      return {
        framework: 'unknown',
        contentPatterns: [],
      };
  }
}

/**
 * Validates content patterns for common mistakes
 */
export function validateContentPatterns(
  patterns: string[],
  framework: Framework,
  root: string
): { valid: boolean; warnings: string[] } {
  const warnings: string[] = [];

  // Check for index.html in SvelteKit projects
  if (framework === 'sveltekit') {
    const hasIndexHtml = patterns.some((p) => p.includes('index.html'));
    if (hasIndexHtml) {
      warnings.push(
        'SvelteKit projects use src/app.html, not index.html. Consider removing "./index.html" from content patterns.'
      );
    }

    // Check if app.html exists and isn't in patterns
    const hasAppHtml = patterns.some((p) => p.includes('app.html'));
    const appHtmlExists = existsSync(join(root, 'src', 'app.html'));
    if (!hasAppHtml && appHtmlExists) {
      warnings.push(
        'Consider adding "./src/app.html" to content patterns to scan your HTML template.'
      );
    }
  }

  // Check for overly broad patterns
  const hasBroadPattern = patterns.some((p) => p === './src/**/*' || p === './**/*');
  if (hasBroadPattern) {
    warnings.push(
      'Overly broad content patterns detected. Consider specifying file extensions like "./src/**/*.{svelte,ts}" for better performance.'
    );
  }

  return {
    valid: warnings.length === 0,
    warnings,
  };
}
