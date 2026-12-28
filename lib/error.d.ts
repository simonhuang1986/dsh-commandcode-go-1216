/**
 * Raise an `LlmError` with a provider-chosen failure code.
 *
 * dsh 0.2.0 accepted any string in the `LlmError` constructor. dsh 0.2.2-rc.x
 * restricted the constructor to built-in codes and added
 * `LlmError.fromFailure(failure)` for codes a provider chooses itself. dsh
 * 0.4 keeps that split. This helper tries `fromFailure` first and falls back
 * to the old constructor, so one build serves both harness lines.
 */
import { LlmError } from '@deepseek-ai/dsh-llm';
export declare function llmFailure(message: string, code: string): LlmError;
