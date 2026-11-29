/**
 * Узкий вход фичи для тестов: чистые правила фильтрации, сортировки и приоритета.
 *
 * Публичный `index.ts` фичи тянет `.vue` и Nuxt-зависимости (`useProjectsFilter`),
 * поэтому e2e-тесты (Playwright) берут только эту точку входа.
 */
export {
    DEFAULT_SORT,
    findSortOption,
    sortOptions,
    type SortDirection,
    type SortLabelKey,
    type SortOption,
    type SortValue
} from '../model/sort'
export {
    buildQuery,
    checkIsSortValue,
    readQueryState,
    readStackQuery,
    selectProjects,
    type QueryState
} from '../model/query'
export { sortStacks, STACK_PRIORITY } from '../model/stackPriority'
