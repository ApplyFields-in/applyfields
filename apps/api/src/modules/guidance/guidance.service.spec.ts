import { describe, expect, it } from 'vitest';
import { askGuidanceDtoSchema } from './guidance.service.js';

describe('askGuidanceDtoSchema', () => {
  const id = '123e4567-e89b-42d3-a456-426614174000';

  it("lets a guest ask again with the 'guest-session' id the API gave them", () => {
    const parsed = askGuidanceDtoSchema.safeParse({ question: 'And after that?', conversation_id: 'guest-session' });
    expect(parsed.success).toBe(true);
    expect(parsed.data?.conversation_id).toBeUndefined();
  });

  it('keeps a real conversation id', () => {
    expect(askGuidanceDtoSchema.parse({ question: 'Hello', conversation_id: id }).conversation_id).toBe(id);
  });
});
