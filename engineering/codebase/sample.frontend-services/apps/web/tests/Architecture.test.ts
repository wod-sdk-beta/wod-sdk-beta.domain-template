import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const eslint = new ESLint();

describe('application boundaries', () => {
  it('rejects a presentation import from application orchestration', async () => {
    const [result] = await eslint.lintText(
      "import Page from '../../presentation/console/pages/ConsolePage.vue'; void Page;",
      { filePath: 'src/application/greetings/Invalid.ts' },
    );
    expect(result?.messages.some((message) => message.ruleId === 'no-restricted-imports')).toBe(true);
  });

  it('allows an integration seam from the application layer', async () => {
    const source = "import { greetingsApi } from '../../integration/greetings'; void greetingsApi;";
    const [result] = await eslint.lintText(source, { filePath: 'src/application/greetings/Valid.ts' });
    expect(result?.messages).toEqual([]);
  });
});
