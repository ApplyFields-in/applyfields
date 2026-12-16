import type { SearchResultType } from '@applyfields/types';

/**
 * Career items live in search_index too, but /search serves the citizen portal (Apply + services).
 * Career is its own site (apps/career), so its results stay out of citizen search.
 */
export const CAREER_RESULT_TYPES = ['career', 'course', 'institution', 'roadmap'] as const satisfies readonly SearchResultType[];
