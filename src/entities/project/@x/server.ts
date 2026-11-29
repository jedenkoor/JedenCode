/**
 * Узкий вход сущности для серверного кода.
 *
 * Nitro не должен тянуть UI-слой слайса (`ProjectCard.vue`) через общий `index.ts`,
 * поэтому сервер импортирует только типы и константы, которые ему нужны.
 */
export type { ProjectAdmin } from '../model/admin'
export type { Project, ProjectType } from '../model/types'
export { PROJECT_TYPE_MESSAGE_KEYS } from '../model/projectTypeMessages'
