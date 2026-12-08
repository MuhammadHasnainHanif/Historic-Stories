import { getCollection, type CollectionEntry } from 'astro:content';
import { defaultLocale, type Locale } from '../i18n/ui';

export type Story = CollectionEntry<'stories'>;

/** All stories, keyed by prophet id, in the default locale. */
export async function storiesByProphet(): Promise<Map<string, Story>> {
  const all = await getCollection('stories', (e) => e.id.startsWith(`${defaultLocale}/`));
  return new Map(all.map((e) => [e.data.prophet, e]));
}

/** Story in the requested locale, falling back to the default locale. */
export async function storyFor(prophetId: string, locale: Locale): Promise<{ story: Story; translated: boolean } | null> {
  const all = await getCollection('stories');
  const exact = all.find((e) => e.id === `${locale}/${prophetId}`);
  if (exact) return { story: exact, translated: true };
  const fallback = all.find((e) => e.id === `${defaultLocale}/${prophetId}`);
  return fallback ? { story: fallback, translated: locale === defaultLocale } : null;
}

export const storyPath = (locale: Locale, prophetId: string) => `/${locale}/prophets/${prophetId}/`;
