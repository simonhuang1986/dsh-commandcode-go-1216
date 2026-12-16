/**
 * Command Code client identity and gateway endpoint selection.
 *
 * This is the DSH-plugin counterpart of the official client's
 * `buildCommandAuthHeaders` (command-code CLI 1.96.2, `dist/cli.mjs`).
 * The `v1` mode speaks the surface the official CLI speaks since 1.95.0:
 * `POST /v1/generate` with the CLI identity headers. The `legacy` mode keeps
 * the pre-1.95 `/alpha/generate` transport and its headers for rollback.
 *
 * @module dsh-commandcode-go-provider/identity
 */

import { randomBytes } from 'node:crypto'
import { basename } from 'node:path'

export type CommandCodeApiMode = 'v1' | 'legacy'

/** Default transport: the official CLI's current `/v1/generate` API. */
export const DEFAULT_API_MODE: CommandCodeApiMode = 'v1'

/** Command Code CLI release this profile's identity mirrors. */
export const DEFAULT_CLI_VERSION = '1.96.2'

/** Surface identifier the official CLI sends in `x-cli-surface`. */
export const DEFAULT_CLI_SURFACE = 'cli'

/** Version header the legacy `/alpha/generate` transport expects. */
export const LEGACY_CC_VERSION = '1.74.0'

/** One `sess_...` id per process, like the official CLI's session id. */
const PROCESS_SESSION_ID = `sess_${randomBytes(8).toString('hex')}`

/** Stable per-process session id for `x-session-id`. */
export function commandSessionId(): string {
  return PROCESS_SESSION_ID
}

/** Default `x-project-slug`: the current working directory's basename. */
export function defaultProjectSlug(workingDirectory: string = process.cwd()): string {
  return basename(workingDirectory) || 'dsh'
}

export interface CommandCodeHeaderOptions {
  /** Transport mode; selects the endpoint and header family. */
  apiMode: CommandCodeApiMode
  /** Bearer API key. */
  apiKey: string
  /** `x-command-code-version` value in `v1` mode. */
  cliVersion: string
  /** `x-cli-surface` value in `v1` mode. */
  cliSurface: string
  /** `x-project-slug` value in `v1` mode. */
  projectSlug: string
  /** `x-taste-learning` value in `v1` mode. */
  tasteLearning: boolean
  /** `x-session-id` value; defaults to the per-process id. */
  sessionId?: string
}

/**
 * Outbound headers for one gateway request.
 * @param options - transport mode and identity facts.
 * @param legacyAttribution - attribution headers (User-Agent) merged only in legacy mode.
 * @returns header map ready for `fetch`.
 */
export function buildCommandHeaders(
  options: CommandCodeHeaderOptions,
  legacyAttribution?: Readonly<Record<string, string>>,
): Record<string, string> {
  if (options.apiMode === 'legacy') {
    return {
      'authorization': `Bearer ${options.apiKey}`,
      'content-type': 'application/json',
      'x-command-code-version': LEGACY_CC_VERSION,
      'x-cli-environment': 'production',
      'x-co-flag': 'false',
      ...legacyAttribution,
    }
  }
  return {
    'authorization': `Bearer ${options.apiKey}`,
    'content-type': 'application/json',
    'user-agent': 'cli',
    'x-command-code-version': options.cliVersion,
    'x-cli-environment': 'production',
    'x-cli-surface': options.cliSurface,
    'x-project-slug': options.projectSlug,
    'x-taste-learning': String(options.tasteLearning),
    'x-session-id': options.sessionId ?? commandSessionId(),
  }
}

/** Gateway URL for the selected transport mode. */
export function gatewayUrl(baseURL: string, apiMode: CommandCodeApiMode): string {
  const base = baseURL.replace(/\/+$/, '')
  return `${base}${apiMode === 'legacy' ? '/alpha/generate' : '/v1/generate'}`
}
