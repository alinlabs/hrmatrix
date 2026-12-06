import type { DataSourceMode, RepositoryModuleKey } from './types';

export interface RepositoryRuntimeConfig {
  defaultSource: DataSourceMode;
  apiBaseUrl: string;
  moduleOverrides: Partial<Record<RepositoryModuleKey, DataSourceMode>>;
}

function readEnvVar(name: string): string | undefined {
  try {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> })?.env;
    if (metaEnv && typeof metaEnv[name] === 'string') {
      return metaEnv[name];
    }
  } catch {
    // ignore in non-Vite Node environments
  }
  try {
    if (typeof process !== 'undefined' && process.env && typeof process.env[name] === 'string') {
      return process.env[name];
    }
  } catch {
    // ignore
  }
  return undefined;
}

function parseMode(raw?: string): DataSourceMode {
  return raw?.trim().toLowerCase() === 'd1' ? 'd1' : 'local';
}

let runtimeConfig: RepositoryRuntimeConfig = {
  defaultSource: parseMode(readEnvVar('VITE_DATA_SOURCE')),
  apiBaseUrl: (readEnvVar('VITE_API_BASE_URL') || '/api').replace(/\/+$/, ''),
  moduleOverrides: {},
};

export function getRepositoryConfig(): Readonly<RepositoryRuntimeConfig> {
  return runtimeConfig;
}

/**
 * Resolves whether a given module should read/write locally or via Cloudflare D1 API.
 * Supports gradual batch cutover (per-module feature flags in Fase 6).
 */
export function getModuleDataSource(moduleKey: RepositoryModuleKey): DataSourceMode {
  return runtimeConfig.moduleOverrides[moduleKey] ?? runtimeConfig.defaultSource;
}

export function setRepositoryConfig(patch: Partial<RepositoryRuntimeConfig>): void {
  runtimeConfig = {
    defaultSource: patch.defaultSource ?? runtimeConfig.defaultSource,
    apiBaseUrl: (patch.apiBaseUrl ?? runtimeConfig.apiBaseUrl).replace(/\/+$/, ''),
    moduleOverrides: {
      ...runtimeConfig.moduleOverrides,
      ...(patch.moduleOverrides ?? {}),
    },
  };
}

export function resetRepositoryConfig(): void {
  runtimeConfig = {
    defaultSource: parseMode(readEnvVar('VITE_DATA_SOURCE')),
    apiBaseUrl: (readEnvVar('VITE_API_BASE_URL') || '/api').replace(/\/+$/, ''),
    moduleOverrides: {},
  };
}
