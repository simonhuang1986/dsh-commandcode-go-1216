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
export type CommandCodeApiMode = 'v1' | 'legacy';
/** Default transport: the official CLI's current `/v1/generate` API. */
export declare const DEFAULT_API_MODE: CommandCodeApiMode;
/** Command Code CLI release this profile's identity mirrors. */
export declare const DEFAULT_CLI_VERSION = "1.96.2";
/** Surface identifier the official CLI sends in `x-cli-surface`. */
export declare const DEFAULT_CLI_SURFACE = "cli";
/** Version header the legacy `/alpha/generate` transport expects. */
export declare const LEGACY_CC_VERSION = "1.74.0";
/** Stable per-process session id for `x-session-id`. */
export declare function commandSessionId(): string;
/** Default `x-project-slug`: the current working directory's basename. */
export declare function defaultProjectSlug(workingDirectory?: string): string;
export interface CommandCodeHeaderOptions {
    /** Transport mode; selects the endpoint and header family. */
    apiMode: CommandCodeApiMode;
    /** Bearer API key. */
    apiKey: string;
    /** `x-command-code-version` value in `v1` mode. */
    cliVersion: string;
    /** `x-cli-surface` value in `v1` mode. */
    cliSurface: string;
    /** `x-project-slug` value in `v1` mode. */
    projectSlug: string;
    /** `x-taste-learning` value in `v1` mode. */
    tasteLearning: boolean;
    /** `x-session-id` value; defaults to the per-process id. */
    sessionId?: string;
}
/**
 * Outbound headers for one gateway request.
 * @param options - transport mode and identity facts.
 * @param legacyAttribution - attribution headers (User-Agent) merged only in legacy mode.
 * @returns header map ready for `fetch`.
 */
export declare function buildCommandHeaders(options: CommandCodeHeaderOptions, legacyAttribution?: Readonly<Record<string, string>>): Record<string, string>;
/** Gateway URL for the selected transport mode. */
export declare function gatewayUrl(baseURL: string, apiMode: CommandCodeApiMode): string;
