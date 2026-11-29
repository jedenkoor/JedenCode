import type { Profile } from '@/entities/profile/model/types'
import type { AppLocale } from '@/shared/constants'
import { getDbPool } from '../utils/db'
import {
    mapProfileRows,
    type ContactRow,
    type EducationRow,
    type ExperienceAchievementRow,
    type ExperienceLinkRow,
    type ExperienceRow,
    type LanguageRow,
    type ProfileRow,
    type SkillGroupRow,
    type SkillRow
} from './profileMapper'

const SELECT_PROFILE = `
    SELECT full_name, title_en, title_ru, headline_en, headline_ru, summary_en, summary_ru,
           location_en, location_ru, experience_years, cv_url_en, cv_url_ru
    FROM profile
    WHERE id = 1
`

const SELECT_CONTACTS = `
    SELECT kind, label, href, is_external
    FROM contacts
    ORDER BY sort_order ASC, id ASC
`

const SELECT_EXPERIENCE = `
    SELECT id, company, descriptor_en, descriptor_ru, role, period_en, period_ru
    FROM experience
    WHERE is_published = 1
    ORDER BY sort_order ASC, id ASC
`

const SELECT_EXPERIENCE_LINKS = `
    SELECT experience_id, label, href
    FROM experience_links
    ORDER BY experience_id ASC, sort_order ASC, id ASC
`

const SELECT_EXPERIENCE_ACHIEVEMENTS = `
    SELECT experience_id, text_en, text_ru
    FROM experience_achievements
    ORDER BY experience_id ASC, sort_order ASC, id ASC
`

const SELECT_EDUCATION = `
    SELECT degree_en, degree_ru, institution_en, institution_ru, period_en, period_ru
    FROM education
    ORDER BY sort_order ASC, id ASC
`

const SELECT_LANGUAGES = `
    SELECT language_en, language_ru, level_en, level_ru
    FROM languages
    ORDER BY sort_order ASC, id ASC
`

const SELECT_SKILL_GROUPS = `
    SELECT id, title_en, title_ru
    FROM skill_groups
    ORDER BY sort_order ASC, id ASC
`

const SELECT_SKILLS = `
    SELECT group_id, text_en, text_ru
    FROM skills
    ORDER BY group_id ASC, sort_order ASC, id ASC
`

const queryRows = async <T>(sql: string): Promise<T[]> => {
    const [rows] = await getDbPool().query(sql)

    return rows as T[]
}

/** Профиль, опыт и навыки из MySQL, уже локализованные. */
export const loadProfile = async (locale: AppLocale): Promise<Profile> => {
    const [profiles, contacts, experience, experienceLinks, experienceAchievements, education, languages, skillGroups, skills] =
        await Promise.all([
            queryRows<ProfileRow>(SELECT_PROFILE),
            queryRows<ContactRow>(SELECT_CONTACTS),
            queryRows<ExperienceRow>(SELECT_EXPERIENCE),
            queryRows<ExperienceLinkRow>(SELECT_EXPERIENCE_LINKS),
            queryRows<ExperienceAchievementRow>(SELECT_EXPERIENCE_ACHIEVEMENTS),
            queryRows<EducationRow>(SELECT_EDUCATION),
            queryRows<LanguageRow>(SELECT_LANGUAGES),
            queryRows<SkillGroupRow>(SELECT_SKILL_GROUPS),
            queryRows<SkillRow>(SELECT_SKILLS)
        ])

    const profile = profiles[0]

    if (!profile) throw new Error('profile content is missing')

    return mapProfileRows(
        {
            profile,
            contacts,
            experience,
            experienceLinks,
            experienceAchievements,
            education,
            languages,
            skillGroups,
            skills
        },
        locale
    )
}
