import type { ResultSetHeader } from 'mysql2'
import type { PoolConnection } from 'mysql2/promise'
import type {
    ProfileAdmin,
    ProfileAdminContact,
    ProfileAdminEducation,
    ProfileAdminExperience,
    ProfileAdminLanguage,
    ProfileAdminSkillGroup
} from '@/entities/profile/@x/server'
import { getDbPool } from '../../utils/db'
import {
    mapProfileRowsToAdmin,
    type AdminContactRow,
    type AdminEducationRow,
    type AdminExperienceAchievementRow,
    type AdminExperienceLinkRow,
    type AdminExperienceRow,
    type AdminLanguageRow,
    type AdminProfileRow,
    type AdminSkillGroupRow,
    type AdminSkillRow
} from './profileMapper'

const SELECT_PROFILE_SQL = `
    SELECT full_name, title_en, title_ru, headline_en, headline_ru, summary_en, summary_ru,
           location_en, location_ru, experience_years, cv_url_en, cv_url_ru
    FROM profile
    WHERE id = 1
`

const SELECT_CONTACTS_SQL = `
    SELECT kind, label, href, is_external
    FROM contacts
    ORDER BY sort_order ASC, id ASC
`

const SELECT_EXPERIENCE_SQL = `
    SELECT id, company, descriptor_en, descriptor_ru, role, period_en, period_ru, is_published
    FROM experience
    ORDER BY sort_order ASC, id ASC
`

const SELECT_EXPERIENCE_LINKS_SQL = `
    SELECT experience_id, label, href
    FROM experience_links
    ORDER BY experience_id ASC, sort_order ASC, id ASC
`

const SELECT_EXPERIENCE_ACHIEVEMENTS_SQL = `
    SELECT experience_id, text_en, text_ru
    FROM experience_achievements
    ORDER BY experience_id ASC, sort_order ASC, id ASC
`

const SELECT_EDUCATION_SQL = `
    SELECT degree_en, degree_ru, institution_en, institution_ru, period_en, period_ru
    FROM education
    ORDER BY sort_order ASC, id ASC
`

const SELECT_LANGUAGES_SQL = `
    SELECT language_en, language_ru, level_en, level_ru
    FROM languages
    ORDER BY sort_order ASC, id ASC
`

const SELECT_SKILL_GROUPS_SQL = `
    SELECT id, title_en, title_ru
    FROM skill_groups
    ORDER BY sort_order ASC, id ASC
`

const SELECT_SKILLS_SQL = `
    SELECT group_id, text_en, text_ru
    FROM skills
    ORDER BY group_id ASC, sort_order ASC, id ASC
`

const UPSERT_PROFILE_SQL = `
    INSERT INTO profile
        (id, full_name, title_en, title_ru, headline_en, headline_ru, summary_en, summary_ru,
         location_en, location_ru, experience_years, cv_url_en, cv_url_ru)
    VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
        full_name = VALUES(full_name),
        title_en = VALUES(title_en),
        title_ru = VALUES(title_ru),
        headline_en = VALUES(headline_en),
        headline_ru = VALUES(headline_ru),
        summary_en = VALUES(summary_en),
        summary_ru = VALUES(summary_ru),
        location_en = VALUES(location_en),
        location_ru = VALUES(location_ru),
        experience_years = VALUES(experience_years),
        cv_url_en = VALUES(cv_url_en),
        cv_url_ru = VALUES(cv_url_ru)
`

const INSERT_CONTACT_SQL = `
    INSERT INTO contacts (kind, label, href, is_external, sort_order)
    VALUES (?, ?, ?, ?, ?)
`

const INSERT_EXPERIENCE_SQL = `
    INSERT INTO experience
        (company, descriptor_en, descriptor_ru, role, period_en, period_ru, sort_order, is_published)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`

const INSERT_EXPERIENCE_LINK_SQL = `
    INSERT INTO experience_links (experience_id, label, href, sort_order)
    VALUES (?, ?, ?, ?)
`

const INSERT_EXPERIENCE_ACHIEVEMENT_SQL = `
    INSERT INTO experience_achievements (experience_id, text_en, text_ru, sort_order)
    VALUES (?, ?, ?, ?)
`

const INSERT_EDUCATION_SQL = `
    INSERT INTO education
        (degree_en, degree_ru, institution_en, institution_ru, period_en, period_ru, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
`

const INSERT_LANGUAGE_SQL = `
    INSERT INTO languages (language_en, language_ru, level_en, level_ru, sort_order)
    VALUES (?, ?, ?, ?, ?)
`

const INSERT_SKILL_GROUP_SQL = `
    INSERT INTO skill_groups (title_en, title_ru, sort_order)
    VALUES (?, ?, ?)
`

const INSERT_SKILL_SQL = `
    INSERT INTO skills (group_id, text_en, text_ru, sort_order)
    VALUES (?, ?, ?, ?)
`

/** Дочерние таблицы чистятся перед полной перезаписью; опыт уносит ссылки и достижения */
const DELETE_CONTENT_SQL = [
    'DELETE FROM skills',
    'DELETE FROM skill_groups',
    'DELETE FROM experience',
    'DELETE FROM education',
    'DELETE FROM languages',
    'DELETE FROM contacts'
]

const queryRows = async <T>(sql: string): Promise<T[]> => {
    const [rows] = await getDbPool().query(sql)

    return rows as T[]
}

/** Полный профиль для админки: обе локали и все записи, включая черновики */
export const loadAdminProfile = async (): Promise<ProfileAdmin> => {
    const [
        profiles,
        contacts,
        experience,
        experienceLinks,
        experienceAchievements,
        education,
        languages,
        skillGroups,
        skills
    ] = await Promise.all([
        queryRows<AdminProfileRow>(SELECT_PROFILE_SQL),
        queryRows<AdminContactRow>(SELECT_CONTACTS_SQL),
        queryRows<AdminExperienceRow>(SELECT_EXPERIENCE_SQL),
        queryRows<AdminExperienceLinkRow>(SELECT_EXPERIENCE_LINKS_SQL),
        queryRows<AdminExperienceAchievementRow>(SELECT_EXPERIENCE_ACHIEVEMENTS_SQL),
        queryRows<AdminEducationRow>(SELECT_EDUCATION_SQL),
        queryRows<AdminLanguageRow>(SELECT_LANGUAGES_SQL),
        queryRows<AdminSkillGroupRow>(SELECT_SKILL_GROUPS_SQL),
        queryRows<AdminSkillRow>(SELECT_SKILLS_SQL)
    ])

    const profile = profiles[0]

    if (!profile) throw new Error('profile content is missing')

    return mapProfileRowsToAdmin({
        profile,
        contacts,
        experience,
        experienceLinks,
        experienceAchievements,
        education,
        languages,
        skillGroups,
        skills
    })
}

const insertContacts = async (
    connection: PoolConnection,
    contacts: ProfileAdminContact[]
): Promise<void> => {
    for (const [index, contact] of contacts.entries()) {
        await connection.execute(INSERT_CONTACT_SQL, [
            contact.kind,
            contact.label,
            contact.href,
            contact.isExternal ? 1 : 0,
            index
        ])
    }
}

const insertExperience = async (
    connection: PoolConnection,
    experience: ProfileAdminExperience[]
): Promise<void> => {
    for (const [index, item] of experience.entries()) {
        const [result] = await connection.execute<ResultSetHeader>(INSERT_EXPERIENCE_SQL, [
            item.company,
            item.descriptorEn || null,
            item.descriptorRu || null,
            item.role,
            item.periodEn,
            item.periodRu,
            index,
            item.isPublished ? 1 : 0
        ])

        for (const [linkIndex, link] of item.links.entries()) {
            await connection.execute(INSERT_EXPERIENCE_LINK_SQL, [
                result.insertId,
                link.label,
                link.href,
                linkIndex
            ])
        }

        for (const [achievementIndex, achievement] of item.achievements.entries()) {
            await connection.execute(INSERT_EXPERIENCE_ACHIEVEMENT_SQL, [
                result.insertId,
                achievement.textEn,
                achievement.textRu,
                achievementIndex
            ])
        }
    }
}

const insertEducation = async (
    connection: PoolConnection,
    education: ProfileAdminEducation[]
): Promise<void> => {
    for (const [index, item] of education.entries()) {
        await connection.execute(INSERT_EDUCATION_SQL, [
            item.degreeEn,
            item.degreeRu,
            item.institutionEn,
            item.institutionRu,
            item.periodEn,
            item.periodRu,
            index
        ])
    }
}

const insertLanguages = async (
    connection: PoolConnection,
    languages: ProfileAdminLanguage[]
): Promise<void> => {
    for (const [index, item] of languages.entries()) {
        await connection.execute(INSERT_LANGUAGE_SQL, [
            item.languageEn,
            item.languageRu,
            item.levelEn,
            item.levelRu,
            index
        ])
    }
}

const insertSkillGroups = async (
    connection: PoolConnection,
    skillGroups: ProfileAdminSkillGroup[]
): Promise<void> => {
    for (const [index, group] of skillGroups.entries()) {
        const [result] = await connection.execute<ResultSetHeader>(INSERT_SKILL_GROUP_SQL, [
            group.titleEn,
            group.titleRu,
            index
        ])

        for (const [skillIndex, skill] of group.skills.entries()) {
            await connection.execute(INSERT_SKILL_SQL, [
                result.insertId,
                skill.textEn,
                skill.textRu,
                skillIndex
            ])
        }
    }
}

/**
 * Полная перезапись профиля в транзакции.
 * Порядок массивов становится `sort_order`, ID дочерних записей не сохраняются.
 */
export const saveAdminProfile = async (input: ProfileAdmin): Promise<ProfileAdmin> => {
    const connection = await getDbPool().getConnection()

    try {
        await connection.beginTransaction()

        await connection.execute(UPSERT_PROFILE_SQL, [
            input.fullName,
            input.titleEn,
            input.titleRu,
            input.headlineEn,
            input.headlineRu,
            input.summaryEn,
            input.summaryRu,
            input.locationEn,
            input.locationRu,
            input.experienceYears,
            input.cvUrlEn,
            input.cvUrlRu
        ])

        for (const sql of DELETE_CONTENT_SQL) await connection.query(sql)

        await insertContacts(connection, input.contacts)
        await insertExperience(connection, input.experience)
        await insertEducation(connection, input.education)
        await insertLanguages(connection, input.languages)
        await insertSkillGroups(connection, input.skillGroups)

        await connection.commit()
    } catch (error) {
        await connection.rollback()
        throw error
    } finally {
        connection.release()
    }

    return loadAdminProfile()
}
