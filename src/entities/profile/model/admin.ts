import type { ProfileContactKind } from './types'

/** Контакт профиля в админке: без id и порядка, порядок задаёт массив */
type ProfileAdminContact = {
    kind: ProfileContactKind
    label: string
    href: string
    isExternal: boolean
}

type ProfileAdminExperienceLink = {
    label: string
    href: string
}

type ProfileAdminExperienceAchievement = {
    textEn: string
    textRu: string
}

type ProfileAdminExperience = {
    company: string
    descriptorEn: string
    descriptorRu: string
    role: string
    periodEn: string
    periodRu: string
    isPublished: boolean
    links: ProfileAdminExperienceLink[]
    achievements: ProfileAdminExperienceAchievement[]
}

type ProfileAdminEducation = {
    degreeEn: string
    degreeRu: string
    institutionEn: string
    institutionRu: string
    periodEn: string
    periodRu: string
}

type ProfileAdminLanguage = {
    languageEn: string
    languageRu: string
    levelEn: string
    levelRu: string
}

type ProfileAdminSkill = {
    textEn: string
    textRu: string
}

type ProfileAdminSkillGroup = {
    titleEn: string
    titleRu: string
    skills: ProfileAdminSkill[]
}

/**
 * Полный профиль для админки: обе локали и все записи, включая черновики опыта.
 * Порядок элементов в массивах — это порядок на сайте.
 */
type ProfileAdmin = {
    fullName: string
    titleEn: string
    titleRu: string
    headlineEn: string
    headlineRu: string
    summaryEn: string
    summaryRu: string
    locationEn: string
    locationRu: string
    experienceYears: number
    cvUrlEn: string
    cvUrlRu: string
    contacts: ProfileAdminContact[]
    experience: ProfileAdminExperience[]
    education: ProfileAdminEducation[]
    languages: ProfileAdminLanguage[]
    skillGroups: ProfileAdminSkillGroup[]
}

export type {
    ProfileAdmin,
    ProfileAdminContact,
    ProfileAdminEducation,
    ProfileAdminExperience,
    ProfileAdminExperienceAchievement,
    ProfileAdminExperienceLink,
    ProfileAdminLanguage,
    ProfileAdminSkill,
    ProfileAdminSkillGroup
}
