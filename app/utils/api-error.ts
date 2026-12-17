import type { FetchError } from 'ofetch';
import { ApiError, type ApiErrorBody } from '~/types/api';

/** Turns whatever `$fetch` threw into the one error type the UI understands. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  const fetchError = error as FetchError<ApiErrorBody>;
  const body = fetchError.data;
  const status = fetchError.response?.status ?? fetchError.statusCode ?? 0;
  if (body && typeof body === 'object' && 'message' in body) {
    return new ApiError(body.message, status, body.errors ?? {}, body.error);
  }
  return new ApiError(status === 0 ? 'NETWORK_ERROR' : fetchError.message, status);
}
