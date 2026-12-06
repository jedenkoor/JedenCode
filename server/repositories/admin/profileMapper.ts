import type {
    ProfileAdmin,
    ProfileAdminContact,
    ProfileContactKind
} from '@/entities/profile/@x/server'

export type AdminProfileRow = {
    full_name: string
    title_en: string
    title_ru: string
    headline_en: string
    headline_ru: string
    summary_en: string
    summary_ru: string
    location_en: string
    location_ru: string
    experience_years: number
    cv_url_en: string
    cv_url_ru: string
}

export type AdminContactRow = {
    kind: string
    label: string
    href: string
    is_external: number
}

export type AdminExperienceRow = {
    id: number
    company: string
    descriptor_en: string | null
    descriptor_ru: string | null
    role: string
    period_en: string
    period_ru: string
    is_published: number
}

export type AdminExperienceLinkRow = {
    experience_id: number
    label: string
    href: string
}

export type AdminExperienceAchievementRow = {
    experience_id: number
    text_en: string
    text_ru: string
}

export type AdminEducationRow = {
    degree_en: string
    degree_ru: string
    institution_en: string
    institution_ru: string
    period_en: string
    period_ru: string
}

export type AdminLanguageRow = {
    language_en: string
    language_ru: string
    level_en: string
    level_ru: string
}

export type AdminSkillGroupRow = {
    id: number
    title_en: string
    title_ru: string
}

export type AdminSkillRow = {
    group_id: number
    text_en: string
    text_ru: string
}

export type AdminProfileContentRows = {
    profile: AdminProfileRow
    contacts: AdminContactRow[]
    experience: AdminExperienceRow[]
    experienceLinks: AdminExperienceLinkRow[]
    experienceAchievements: AdminExperienceAchievementRow[]
    education: AdminEducationRow[]
    languages: AdminLanguageRow[]
    skillGroups: AdminSkillGroupRow[]
    skills: AdminSkillRow[]
}

const CONTACT_KINDS: ProfileContactKind[] = ['email', 'phone', 'telegram', 'github', 'linkedin']

const checkIsContactKind = (value: string): value is ProfileContactKind =>
    CONTACT_KINDS.includes(value as ProfileContactKind)

const groupBy = <T>(items: T[], getKey: (item: T) => number): Map<number, T[]> => {
    const groups = new Map<number, T[]>()

    for (const item of items) {
        const key = getKey(item)
        const list = groups.get(key)

        if (list) list.push(item)
        else groups.set(key, [item])
    }

    return groups
}

const mapContact = (row: AdminContactRow): ProfileAdminContact => {
    if (!checkIsContactKind(row.kind)) throw new Error(`Unknown contact kind: ${row.kind}`)

    return {
        kind: row.kind,
        label: row.label,
        href: row.href,
        isExternal: Boolean(row.is_external)
    }
}

/** Полный профиль из строк БД: обе локали, черновики опыта и вложенные списки */
export const mapProfileRowsToAdmin = (rows: AdminProfileContentRows): ProfileAdmin => {
    const linksByExperience = groupBy(rows.experienceLinks, link => link.experience_id)
    const achievementsByExperience = groupBy(
        rows.experienceAchievements,
        achievement => achievement.experience_id
    )
    const skillsByGroup = groupBy(rows.skills, skill => skill.group_id)

    return {
        fullName: rows.profile.full_name,
        titleEn: rows.profile.title_en,
        titleRu: rows.profile.title_ru,
        headlineEn: rows.profile.headline_en,
        headlineRu: rows.profile.headline_ru,
        summaryEn: rows.profile.summary_en,
        summaryRu: rows.profile.summary_ru,
        locationEn: rows.profile.location_en,
        locationRu: rows.profile.location_ru,
        experienceYears: rows.profile.experience_years,
        cvUrlEn: rows.profile.cv_url_en,
        cvUrlRu: rows.profile.cv_url_ru,
        contacts: rows.contacts.map(mapContact),
        experience: rows.experience.map(item => ({
            company: item.company,
            descriptorEn: item.descriptor_en ?? '',
            descriptorRu: item.descriptor_ru ?? '',
            role: item.role,
            periodEn: item.period_en,
            periodRu: item.period_ru,
            isPublished: Boolean(item.is_published),
            links: (linksByExperience.get(item.id) ?? []).map(link => ({
                label: link.label,
                href: link.href
            })),
            achievements: (achievementsByExperience.get(item.id) ?? []).map(achievement => ({
                textEn: achievement.text_en,
                textRu: achievement.text_ru
            }))
        })),
        education: rows.education.map(item => ({
            degreeEn: item.degree_en,
            degreeRu: item.degree_ru,
            institutionEn: item.institution_en,
            institutionRu: item.institution_ru,
            periodEn: item.period_en,
            periodRu: item.period_ru
        })),
        languages: rows.languages.map(item => ({
            languageEn: item.language_en,
            languageRu: item.language_ru,
            levelEn: item.level_en,
            levelRu: item.level_ru
        })),
        skillGroups: rows.skillGroups.map(group => ({
            titleEn: group.title_en,
            titleRu: group.title_ru,
            skills: (skillsByGroup.get(group.id) ?? []).map(skill => ({
                textEn: skill.text_en,
                textRu: skill.text_ru
            }))
        }))
    }
}
