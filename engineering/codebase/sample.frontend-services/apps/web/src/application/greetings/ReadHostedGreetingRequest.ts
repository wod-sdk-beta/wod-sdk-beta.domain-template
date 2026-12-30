import { UrlExtensions } from '@wod-sdk-beta/fe/foundation/dom';
import { GreetingRouteConstants } from '@wod-sdk-beta/fe-sample/contracts';
import type { HostedGreetingRequest } from '../../domain/greetings/HostedGreetingRequest';

/**
 * Reads the hosted page's request; a return URL is kept only when it leads to an allowed origin.
 *
 * @param allowedOrigins Where a return URL may lead; a domain passes the origins of its registered apps.
 */
export function readHostedGreetingRequest(
  query: Readonly<Record<string, unknown>>,
  allowedOrigins: ReadonlyArray<string> = [window.location.origin],
): HostedGreetingRequest {
  return {
    name: text(query[GreetingRouteConstants.nameParameter]) ?? '',
    returnUrl: allowedReturnUrl(text(query[GreetingRouteConstants.returnUrlParameter]), allowedOrigins),
  };
}

/** Returns an absolute web address whose origin is in `allowedOrigins`, else `null`. */
function allowedReturnUrl(value: string | null, allowedOrigins: ReadonlyArray<string>): string | null {
  const url = UrlExtensions.safeWeb(value);
  return url !== undefined && allowedOrigins.includes(new URL(url).origin) ? url : null;
}

/** Returns a query value as text: the value itself, or the first text of a repeated parameter. */
function text(value: unknown): string | null {
  if (typeof value === 'string') return value;
  return Array.isArray(value) ? (value.find((item): item is string => typeof item === 'string') ?? null) : null;
}
