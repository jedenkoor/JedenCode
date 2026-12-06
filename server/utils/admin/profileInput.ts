import type {
    ProfileAdmin,
    ProfileAdminContact,
    ProfileAdminEducation,
    ProfileAdminExperience,
    ProfileAdminExperienceAchievement,
    ProfileAdminExperienceLink,
    ProfileAdminLanguage,
    ProfileAdminSkill,
    ProfileAdminSkillGroup,
    ProfileContactKind
} from '@/entities/profile/@x/server'
import type { FormFieldError, FormFieldErrors } from '@/shared/constants'

export type ProfileInputResult =
    | { ok: true; value: ProfileAdmin }
    | { ok: false; errors: FormFieldErrors }

export const PROFILE_LIMITS = {
    fullName: { min: 2, max: 120 },
    title: { min: 2, max: 160 },
    headline: { min: 2, max: 255 },
    summary: { min: 10, max: 4000 },
    location: { min: 2, max: 120 },
    experienceYears: { min: 0, max: 80 },
    cvUrl: { max: 255 },
    contacts: { max: 20, labelMax: 160, hrefMax: 255 },
    experience: {
        max: 30,
        companyMax: 160,
        descriptorMax: 255,
        roleMax: 160,
        periodMax: 80,
        linksMax: 20,
        achievementsMax: 50,
        achievementMax: 2000
    },
    education: {
        max: 20,
        degreeMax: 160,
        institutionMax: 200,
        periodMax: 80
    },
    languages: {
        max: 20,
        languageMax: 80,
        levelMax: 80
    },
    skillGroups: {
        max: 30,
        titleMax: 120,
        skillsMax: 100,
        skillMax: 160
    }
} as const

const CONTACT_KINDS: ProfileContactKind[] = ['email', 'phone', 'telegram', 'github', 'linkedin']

const HTTP_URL_PATTERN = /^https?:\/\/[^\s]+$/
const LOCAL_PATH_PATTERN = /^\/[^\s]*$/
const MAILTO_PATTERN = /^mailto:[^\s]+$/
const TEL_PATTERN = /^tel:[^\s]+$/

/** Управляющие символы, кроме табуляции и переводов строк */
const CONTROL_CHARS_PATTERN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/

const checkIsContactKind = (value: string): value is ProfileContactKind =>
    CONTACT_KINDS.includes(value as ProfileContactKind)

const checkIsRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value)

const readPayload = (payload: unknown): Record<string, unknown> =>
    checkIsRecord(payload) ? payload : {}

const readString = (source: Record<string, unknown>, field: string): string => {
    const value = source[field]

    return typeof value === 'string' ? value.trim() : ''
}

const readArray = (
    source: Record<string, unknown>,
    field: string,
    path: string,
    errors: FormFieldErrors
): unknown[] => {
    const value = source[field]

    if (value === undefined || value === null) return []

    if (!Array.isArray(value)) {
        errors[path] = 'invalidType'

        return []
    }

    return value
}

const validateText = (
    value: string,
    limits: { readonly min: number; readonly max: number },
    checkIsOptional = false
): FormFieldError | undefined => {
    if (!value) return checkIsOptional ? undefined : 'required'
    if (value.length < limits.min) return 'tooShort'
    if (value.length > limits.max) return 'tooLong'
    if (CONTROL_CHARS_PATTERN.test(value)) return 'invalidFormat'

    return undefined
}

const validateHttpLink = (value: string, checkIsRequired: boolean): FormFieldError | undefined => {
    if (!value) return checkIsRequired ? 'required' : undefined
    if (value.length > PROFILE_LIMITS.contacts.hrefMax) return 'tooLong'
    if (!HTTP_URL_PATTERN.test(value)) return 'invalidFormat'

    return undefined
}

const validateCvUrl = (value: string): FormFieldError | undefined => {
    if (!value) return 'required'
    if (value.length > PROFILE_LIMITS.cvUrl.max) return 'tooLong'
    if (!LOCAL_PATH_PATTERN.test(value) && !HTTP_URL_PATTERN.test(value)) return 'invalidFormat'

    return undefined
}

const validateContactHref = (kind: string, value: string): FormFieldError | undefined => {
    if (!value) return 'required'
    if (value.length > PROFILE_LIMITS.contacts.hrefMax) return 'tooLong'

    if (kind === 'email') return MAILTO_PATTERN.test(value) ? undefined : 'invalidFormat'
    if (kind === 'phone') return TEL_PATTERN.test(value) ? undefined : 'invalidFormat'

    return HTTP_URL_PATTERN.test(value) ? undefined : 'invalidFormat'
}

const parseContact = (
    source: Record<string, unknown>,
    path: string,
    errors: FormFieldErrors
): ProfileAdminContact => {
    const kind = readString(source, 'kind')
    const label = readString(source, 'label')
    const href = readString(source, 'href')
    const isExternal = source.isExternal

    if (!checkIsContactKind(kind)) errors[`${path}.kind`] = 'invalidType'

    const labelError = validateText(label, { min: 1, max: PROFILE_LIMITS.contacts.labelMax })
    if (labelError) errors[`${path}.label`] = labelError

    const hrefError = validateContactHref(kind, href)
    if (hrefError) errors[`${path}.href`] = hrefError

    if (typeof isExternal !== 'boolean') errors[`${path}.isExternal`] = 'invalidType'

    return { kind: kind as ProfileContactKind, label, href, isExternal: Boolean(isExternal) }
}

const parseExperienceLink = (
    source: Record<string, unknown>,
    path: string,
    errors: FormFieldErrors
): ProfileAdminExperienceLink => {
    const label = readString(source, 'label')
    const href = readString(source, 'href')

    const labelError = validateText(label, { min: 1, max: PROFILE_LIMITS.contacts.labelMax })
    if (labelError) errors[`${path}.label`] = labelError

    const hrefError = validateHttpLink(href, true)
    if (hrefError) errors[`${path}.href`] = hrefError

    return { label, href }
}

const parseExperienceAchievement = (
    source: Record<string, unknown>,
    path: string,
    errors: FormFieldErrors
): ProfileAdminExperienceAchievement => {
    const textEn = readString(source, 'textEn')
    const textRu = readString(source, 'textRu')

    const textEnError = validateText(textEn, {
        min: 2,
        max: PROFILE_LIMITS.experience.achievementMax
    })
    if (textEnError) errors[`${path}.textEn`] = textEnError

    const textRuError = validateText(textRu, {
        min: 2,
        max: PROFILE_LIMITS.experience.achievementMax
    })
    if (textRuError) errors[`${path}.textRu`] = textRuError

    return { textEn, textRu }
}

const parseExperience = (
    source: Record<string, unknown>,
    path: string,
    errors: FormFieldErrors
): ProfileAdminExperience => {
    const company = readString(source, 'company')
    const descriptorEn = readString(source, 'descriptorEn')
    const descriptorRu = readString(source, 'descriptorRu')
    const role = readString(source, 'role')
    const periodEn = readString(source, 'periodEn')
    const periodRu = readString(source, 'periodRu')
    const isPublished = source.isPublished

    const companyError = validateText(company, {
        min: 2,
        max: PROFILE_LIMITS.experience.companyMax
    })
    if (companyError) errors[`${path}.company`] = companyError

    const descriptorEnError = validateText(
        descriptorEn,
        { min: 2, max: PROFILE_LIMITS.experience.descriptorMax },
        true
    )
    if (descriptorEnError) errors[`${path}.descriptorEn`] = descriptorEnError

    const descriptorRuError = validateText(
        descriptorRu,
        { min: 2, max: PROFILE_LIMITS.experience.descriptorMax },
        true
    )
    if (descriptorRuError) errors[`${path}.descriptorRu`] = descriptorRuError

    const roleError = validateText(role, { min: 2, max: PROFILE_LIMITS.experience.roleMax })
    if (roleError) errors[`${path}.role`] = roleError

    const periodEnError = validateText(periodEn, {
        min: 1,
        max: PROFILE_LIMITS.experience.periodMax
    })
    if (periodEnError) errors[`${path}.periodEn`] = periodEnError

    const periodRuError = validateText(periodRu, {
        min: 1,
        max: PROFILE_LIMITS.experience.periodMax
    })
    if (periodRuError) errors[`${path}.periodRu`] = periodRuError

    if (typeof isPublished !== 'boolean') errors[`${path}.isPublished`] = 'invalidType'

    const linksRaw = readArray(source, 'links', `${path}.links`, errors)
    if (linksRaw.length > PROFILE_LIMITS.experience.linksMax) errors[`${path}.links`] = 'tooMany'

    const links = linksRaw.flatMap((raw, index) => {
        const linkPath = `${path}.links.${index}`

        if (!checkIsRecord(raw)) {
            errors[linkPath] = 'invalidType'

            return []
        }

        return [parseExperienceLink(raw, linkPath, errors)]
    })

    const achievementsRaw = readArray(source, 'achievements', `${path}.achievements`, errors)
    if (achievementsRaw.length > PROFILE_LIMITS.experience.achievementsMax) {
        errors[`${path}.achievements`] = 'tooMany'
    }

    const achievements = achievementsRaw.flatMap((raw, index) => {
        const achievementPath = `${path}.achievements.${index}`

        if (!checkIsRecord(raw)) {
            errors[achievementPath] = 'invalidType'

            return []
        }

        return [parseExperienceAchievement(raw, achievementPath, errors)]
    })

    return {
        company,
        descriptorEn,
        descriptorRu,
        role,
        periodEn,
        periodRu,
        isPublished: Boolean(isPublished),
        links,
        achievements
    }
}

const parseEducation = (
    source: Record<string, unknown>,
    path: string,
    errors: FormFieldErrors
): ProfileAdminEducation => {
    const degreeEn = readString(source, 'degreeEn')
    const degreeRu = readString(source, 'degreeRu')
    const institutionEn = readString(source, 'institutionEn')
    const institutionRu = readString(source, 'institutionRu')
    const periodEn = readString(source, 'periodEn')
    const periodRu = readString(source, 'periodRu')

    const degreeEnError = validateText(degreeEn, {
        min: 2,
        max: PROFILE_LIMITS.education.degreeMax
    })
    if (degreeEnError) errors[`${path}.degreeEn`] = degreeEnError

    const degreeRuError = validateText(degreeRu, {
        min: 2,
        max: PROFILE_LIMITS.education.degreeMax
    })
    if (degreeRuError) errors[`${path}.degreeRu`] = degreeRuError

    const institutionEnError = validateText(institutionEn, {
        min: 2,
        max: PROFILE_LIMITS.education.institutionMax
    })
    if (institutionEnError) errors[`${path}.institutionEn`] = institutionEnError

    const institutionRuError = validateText(institutionRu, {
        min: 2,
        max: PROFILE_LIMITS.education.institutionMax
    })
    if (institutionRuError) errors[`${path}.institutionRu`] = institutionRuError

    const periodEnError = validateText(periodEn, {
        min: 1,
        max: PROFILE_LIMITS.education.periodMax
    })
    if (periodEnError) errors[`${path}.periodEn`] = periodEnError

    const periodRuError = validateText(periodRu, {
        min: 1,
        max: PROFILE_LIMITS.education.periodMax
    })
    if (periodRuError) errors[`${path}.periodRu`] = periodRuError

    return { degreeEn, degreeRu, institutionEn, institutionRu, periodEn, periodRu }
}

const parseLanguage = (
    source: Record<string, unknown>,
    path: string,
    errors: FormFieldErrors
): ProfileAdminLanguage => {
    const languageEn = readString(source, 'languageEn')
    const languageRu = readString(source, 'languageRu')
    const levelEn = readString(source, 'levelEn')
    const levelRu = readString(source, 'levelRu')

    const languageEnError = validateText(languageEn, {
        min: 2,
        max: PROFILE_LIMITS.languages.languageMax
    })
    if (languageEnError) errors[`${path}.languageEn`] = languageEnError

    const languageRuError = validateText(languageRu, {
        min: 2,
        max: PROFILE_LIMITS.languages.languageMax
    })
    if (languageRuError) errors[`${path}.languageRu`] = languageRuError

    const levelEnError = validateText(levelEn, { min: 1, max: PROFILE_LIMITS.languages.levelMax })
    if (levelEnError) errors[`${path}.levelEn`] = levelEnError

    const levelRuError = validateText(levelRu, { min: 1, max: PROFILE_LIMITS.languages.levelMax })
    if (levelRuError) errors[`${path}.levelRu`] = levelRuError

    return { languageEn, languageRu, levelEn, levelRu }
}

const parseSkill = (
    source: Record<string, unknown>,
    path: string,
    errors: FormFieldErrors
): ProfileAdminSkill => {
    const textEn = readString(source, 'textEn')
    const textRu = readString(source, 'textRu')

    const textEnError = validateText(textEn, { min: 1, max: PROFILE_LIMITS.skillGroups.skillMax })
    if (textEnError) errors[`${path}.textEn`] = textEnError

    const textRuError = validateText(textRu, { min: 1, max: PROFILE_LIMITS.skillGroups.skillMax })
    if (textRuError) errors[`${path}.textRu`] = textRuError

    return { textEn, textRu }
}

const parseSkillGroup = (
    source: Record<string, unknown>,
    path: string,
    errors: FormFieldErrors
): ProfileAdminSkillGroup => {
    const titleEn = readString(source, 'titleEn')
    const titleRu = readString(source, 'titleRu')

    const titleEnError = validateText(titleEn, {
        min: 2,
        max: PROFILE_LIMITS.skillGroups.titleMax
    })
    if (titleEnError) errors[`${path}.titleEn`] = titleEnError

    const titleRuError = validateText(titleRu, {
        min: 2,
        max: PROFILE_LIMITS.skillGroups.titleMax
    })
    if (titleRuError) errors[`${path}.titleRu`] = titleRuError

    const skillsRaw = readArray(source, 'skills', `${path}.skills`, errors)
    if (skillsRaw.length > PROFILE_LIMITS.skillGroups.skillsMax) {
        errors[`${path}.skills`] = 'tooMany'
    }

    const skills = skillsRaw.flatMap((raw, index) => {
        const skillPath = `${path}.skills.${index}`

        if (!checkIsRecord(raw)) {
            errors[skillPath] = 'invalidType'

            return []
        }

        return [parseSkill(raw, skillPath, errors)]
    })

    return { titleEn, titleRu, skills }
}

/**
 * Проверяет тело запроса админки профиля.
 * Не бросает исключений: любой мусор превращается в ошибки по путям полей.
 */
export const parseProfileInput = (payload: unknown): ProfileInputResult => {
    const source = readPayload(payload)
    const errors: FormFieldErrors = {}

    const fullName = readString(source, 'fullName')
    const titleEn = readString(source, 'titleEn')
    const titleRu = readString(source, 'titleRu')
    const headlineEn = readString(source, 'headlineEn')
    const headlineRu = readString(source, 'headlineRu')
    const summaryEn = readString(source, 'summaryEn')
    const summaryRu = readString(source, 'summaryRu')
    const locationEn = readString(source, 'locationEn')
    const locationRu = readString(source, 'locationRu')
    const experienceYears = source.experienceYears
    const cvUrlEn = readString(source, 'cvUrlEn')
    const cvUrlRu = readString(source, 'cvUrlRu')

    const fullNameError = validateText(fullName, PROFILE_LIMITS.fullName)
    if (fullNameError) errors.fullName = fullNameError

    const titleEnError = validateText(titleEn, PROFILE_LIMITS.title)
    if (titleEnError) errors.titleEn = titleEnError

    const titleRuError = validateText(titleRu, PROFILE_LIMITS.title)
    if (titleRuError) errors.titleRu = titleRuError

    const headlineEnError = validateText(headlineEn, PROFILE_LIMITS.headline)
    if (headlineEnError) errors.headlineEn = headlineEnError

    const headlineRuError = validateText(headlineRu, PROFILE_LIMITS.headline)
    if (headlineRuError) errors.headlineRu = headlineRuError

    const summaryEnError = validateText(summaryEn, PROFILE_LIMITS.summary)
    if (summaryEnError) errors.summaryEn = summaryEnError

    const summaryRuError = validateText(summaryRu, PROFILE_LIMITS.summary)
    if (summaryRuError) errors.summaryRu = summaryRuError

    const locationEnError = validateText(locationEn, PROFILE_LIMITS.location)
    if (locationEnError) errors.locationEn = locationEnError

    const locationRuError = validateText(locationRu, PROFILE_LIMITS.location)
    if (locationRuError) errors.locationRu = locationRuError

    const checkIsExperienceYearsValid =
        typeof experienceYears === 'number' &&
        Number.isInteger(experienceYears) &&
        experienceYears >= PROFILE_LIMITS.experienceYears.min &&
        experienceYears <= PROFILE_LIMITS.experienceYears.max

    if (!checkIsExperienceYearsValid) errors.experienceYears = 'invalidFormat'

    const cvUrlEnError = validateCvUrl(cvUrlEn)
    if (cvUrlEnError) errors.cvUrlEn = cvUrlEnError

    const cvUrlRuError = validateCvUrl(cvUrlRu)
    if (cvUrlRuError) errors.cvUrlRu = cvUrlRuError

    const contactsRaw = readArray(source, 'contacts', 'contacts', errors)
    if (contactsRaw.length > PROFILE_LIMITS.contacts.max) errors.contacts = 'tooMany'

    const contacts = contactsRaw.flatMap((raw, index) => {
        const path = `contacts.${index}`

        if (!checkIsRecord(raw)) {
            errors[path] = 'invalidType'

            return []
        }

        return [parseContact(raw, path, errors)]
    })

    const experienceRaw = readArray(source, 'experience', 'experience', errors)
    if (experienceRaw.length > PROFILE_LIMITS.experience.max) errors.experience = 'tooMany'

    const experience = experienceRaw.flatMap((raw, index) => {
        const path = `experience.${index}`

        if (!checkIsRecord(raw)) {
            errors[path] = 'invalidType'

            return []
        }

        return [parseExperience(raw, path, errors)]
    })

    const educationRaw = readArray(source, 'education', 'education', errors)
    if (educationRaw.length > PROFILE_LIMITS.education.max) errors.education = 'tooMany'

    const education = educationRaw.flatMap((raw, index) => {
        const path = `education.${index}`

        if (!checkIsRecord(raw)) {
            errors[path] = 'invalidType'

            return []
        }

        return [parseEducation(raw, path, errors)]
    })

    const languagesRaw = readArray(source, 'languages', 'languages', errors)
    if (languagesRaw.length > PROFILE_LIMITS.languages.max) errors.languages = 'tooMany'

    const languages = languagesRaw.flatMap((raw, index) => {
        const path = `languages.${index}`

        if (!checkIsRecord(raw)) {
            errors[path] = 'invalidType'

            return []
        }

        return [parseLanguage(raw, path, errors)]
    })

    const skillGroupsRaw = readArray(source, 'skillGroups', 'skillGroups', errors)
    if (skillGroupsRaw.length > PROFILE_LIMITS.skillGroups.max) errors.skillGroups = 'tooMany'

    const skillGroups = skillGroupsRaw.flatMap((raw, index) => {
        const path = `skillGroups.${index}`

        if (!checkIsRecord(raw)) {
            errors[path] = 'invalidType'

            return []
        }

        return [parseSkillGroup(raw, path, errors)]
    })

    if (Object.keys(errors).length) return { ok: false, errors }

    return {
        ok: true,
        value: {
            fullName,
            titleEn,
            titleRu,
            headlineEn,
            headlineRu,
            summaryEn,
            summaryRu,
            locationEn,
            locationRu,
            experienceYears: experienceYears as number,
            cvUrlEn,
            cvUrlRu,
            contacts,
            experience,
            education,
            languages,
            skillGroups
        }
    }
}
