/**
 * auth.ts — Unified auth store (re-exports from authStore).
 * Kept for backwards compatibility with pages that import from '../store/auth'.
 * The canonical store lives in authStore.ts.
 */
export { useAuthStore } from './authStore';
