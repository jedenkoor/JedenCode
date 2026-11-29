/** Приоритет тегов в фильтре: сначала основной стек, затем инструменты. */
export const STACK_PRIORITY = [
    'Nuxt 3',
    'Nuxt 2',
    'Vue 3',
    'Vue 2',
    'TypeScript',
    'JavaScript',
    'SSR',
    'SEO',
    'Webpack',
    'Vite',
    'ModX',
    'jQuery'
] as const

const priorityIndex = new Map<string, number>(STACK_PRIORITY.map((stack, index) => [stack, index]))

/**
 * Сортирует теги по фиксированному приоритету.
 * Теги вне списка идут после известных и сортируются по алфавиту с учётом локали.
 */
export const sortStacks = (stacks: readonly string[], collator: Intl.Collator): string[] =>
    [...stacks].sort((a, b) => {
        const indexA = priorityIndex.get(a)
        const indexB = priorityIndex.get(b)

        if (indexA !== undefined && indexB !== undefined) return indexA - indexB
        if (indexA !== undefined) return -1
        if (indexB !== undefined) return 1

        return collator.compare(a, b)
    })
