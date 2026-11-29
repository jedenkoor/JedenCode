import type {
    Profile,
    ProfileContact,
    ProfileContactKind,
    ProfileEducation,
    ProfileExperience,
    ProfileLanguage,
    ProfileSkillGroup
} from '@/entities/profile/model/types'
import type { AppLocale } from '@/shared/constants'

export type ProfileRow = {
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

export type ContactRow = {
    kind: string
    label: string
    href: string
    is_external: number
}

export type ExperienceRow = {
    id: number
    company: string
    descriptor_en: string | null
    descriptor_ru: string | null
    role: string
    period_en: string
    period_ru: string
}

export type ExperienceLinkRow = {
    experience_id: number
    label: string
    href: string
}

export type ExperienceAchievementRow = {
    experience_id: number
    text_en: string
    text_ru: string
}

export type EducationRow = {
    degree_en: string
    degree_ru: string
    institution_en: string
    institution_ru: string
    period_en: string
    period_ru: string
}

export type LanguageRow = {
    language_en: string
    language_ru: string
    level_en: string
    level_ru: string
}

export type SkillGroupRow = {
    id: number
    title_en: string
    title_ru: string
}

export type SkillRow = {
    group_id: number
    text_en: string
    text_ru: string
}

export type ProfileContentRows = {
    profile: ProfileRow
    contacts: ContactRow[]
    experience: ExperienceRow[]
    experienceLinks: ExperienceLinkRow[]
    experienceAchievements: ExperienceAchievementRow[]
    education: EducationRow[]
    languages: LanguageRow[]
    skillGroups: SkillGroupRow[]
    skills: SkillRow[]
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

const mapContact = (row: ContactRow): ProfileContact => {
    if (!checkIsContactKind(row.kind)) throw new Error(`Unknown contact kind: ${row.kind}`)

    return {
        kind: row.kind,
        label: row.label,
        href: row.href,
        isExternal: Boolean(row.is_external)
    }
}

const mapExperience = (
    row: ExperienceRow,
    links: ExperienceLinkRow[],
    achievements: ExperienceAchievementRow[],
    locale: AppLocale
): ProfileExperience => ({
    company: row.company,
    descriptor: (locale === 'ru' ? row.descriptor_ru : row.descriptor_en) ?? undefined,
    role: row.role,
    period: locale === 'ru' ? row.period_ru : row.period_en,
    projects: links.map(link => ({ label: link.label, href: link.href })),
    achievements: achievements.map(item => (locale === 'ru' ? item.text_ru : item.text_en))
})

const mapEducation = (row: EducationRow, locale: AppLocale): ProfileEducation => ({
    degree: locale === 'ru' ? row.degree_ru : row.degree_en,
    institution: locale === 'ru' ? row.institution_ru : row.institution_en,
    period: locale === 'ru' ? row.period_ru : row.period_en
})

const mapLanguage = (row: LanguageRow, locale: AppLocale): ProfileLanguage => ({
    language: locale === 'ru' ? row.language_ru : row.language_en,
    level: locale === 'ru' ? row.level_ru : row.level_en
})

export const mapProfileRows = (rows: ProfileContentRows, locale: AppLocale): Profile => {
    const linksByExperience = groupBy(rows.experienceLinks, link => link.experience_id)
    const achievementsByExperience = groupBy(rows.experienceAchievements, item => item.experience_id)
    const skillsByGroup = groupBy(rows.skills, skill => skill.group_id)

    const skills: ProfileSkillGroup[] = rows.skillGroups.map(group => ({
        title: locale === 'ru' ? group.title_ru : group.title_en,
        items: (skillsByGroup.get(group.id) ?? []).map(skill => (locale === 'ru' ? skill.text_ru : skill.text_en))
    }))

    return {
        fullName: rows.profile.full_name,
        title: locale === 'ru' ? rows.profile.title_ru : rows.profile.title_en,
        headline: locale === 'ru' ? rows.profile.headline_ru : rows.profile.headline_en,
        summary: locale === 'ru' ? rows.profile.summary_ru : rows.profile.summary_en,
        location: locale === 'ru' ? rows.profile.location_ru : rows.profile.location_en,
        experienceYears: rows.profile.experience_years,
        contacts: rows.contacts.map(mapContact),
        experience: rows.experience.map(item =>
            mapExperience(
                item,
                linksByExperience.get(item.id) ?? [],
                achievementsByExperience.get(item.id) ?? [],
                locale
            )
        ),
        education: rows.education.map(item => mapEducation(item, locale)),
        languages: rows.languages.map(item => mapLanguage(item, locale)),
        skills,
        cvUrl: locale === 'ru' ? rows.profile.cv_url_ru : rows.profile.cv_url_en
    }
}
