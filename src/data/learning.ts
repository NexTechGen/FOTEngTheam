/**
 * Unified learning layer. Merges the tutorial library and the documentation
 * centre into a single browseable list. The content data stays in tutorials.ts
 * and docs.ts (verified sources); this module only unifies the presentation.
 *
 * URLs are kind-scoped because a few ids exist in both datasets
 * (navigation, footer, specialisations, styles):
 *   /InstallationGuide/tutorial/:id  and  /InstallationGuide/doc/:id
 */
import { tutorials, type Tutorial, type TutorialGroup } from './tutorials'
import { docs, type DocArticle } from './docs'

export type LearningKind = 'tutorial' | 'doc'

export type LearningItem =
  | ({ kind: 'tutorial' } & Tutorial)
  | ({ kind: 'doc' } & DocArticle)

export type LearningFilter = 'all' | LearningKind | TutorialGroup

export const learningItems: LearningItem[] = [
  ...tutorials.map((t): LearningItem => ({ kind: 'tutorial', ...t })),
  ...docs.map((d): LearningItem => ({ kind: 'doc', ...d })),
]

/** Resolve an item by id, optionally preferring a kind (related ids live in their own dataset). */
export function getLearningItem(id: string | undefined, kind?: LearningKind): LearningItem | undefined {
  if (kind === 'tutorial') {
    const t = tutorials.find((x) => x.id === id)
    if (t) return { kind: 'tutorial', ...t }
  }
  if (kind === 'doc') {
    const d = docs.find((x) => x.id === id)
    if (d) return { kind: 'doc', ...d }
  }
  const t = tutorials.find((x) => x.id === id)
  if (t) return { kind: 'tutorial', ...t }
  const d = docs.find((x) => x.id === id)
  if (d) return { kind: 'doc', ...d }
  return undefined
}

export const learningPath = (item: { kind: LearningKind; id: string }) => `/InstallationGuide/${item.kind}/${item.id}`
