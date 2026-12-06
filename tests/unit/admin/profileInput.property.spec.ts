import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import type { ProfileAdmin } from '@/entities/profile/@x/server'
import { PROFILE_LIMITS, parseProfileInput } from '../../../server/utils/admin/profileInput'

const SAFE_CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,-'

const safeString = (minLength: number, maxLength: number) =>
    fc
        .array(fc.constantFrom(...SAFE_CHARS), { minLength, maxLength })
        .map(chars => chars.join(''))

const CONTACT_CASES = [
    { kind: 'email', href: 'mailto:user@example.com' },
    { kind: 'phone', href: 'tel:+79000000000' },
    { kind: 'telegram', href: 'https://t.me/jedenkoor' },
    { kind: 'github', href: 'https://github.com/jedenkoor' },
    { kind: 'linkedin', href: 'https://linkedin.com/in/jedenkoor' }
] as const

const contactArb = fc
    .constantFrom(...CONTACT_CASES)
    .chain(({ kind, href }) =>
        fc.record({
            kind: fc.constant(kind),
            label: safeString(1, 160),
            href: fc.constant(href),
            isExternal: fc.boolean()
        })
    )

const linkArb = fc.record({
    label: safeString(1, 160),
    href: fc.constantFrom('https://example.com/', 'https://t.me/jedenkoor')
})

const achievementArb = fc.record({
    textEn: safeString(2, 200),
    textRu: safeString(2, 200)
})

const experienceArb = fc.record({
    company: safeString(2, 160),
    descriptorEn: fc.oneof(fc.constant(''), safeString(2, 255)),
    descriptorRu: fc.oneof(fc.constant(''), safeString(2, 255)),
    role: safeString(2, 160),
    periodEn: safeString(1, 80),
    periodRu: safeString(1, 80),
    isPublished: fc.boolean(),
    links: fc.array(linkArb, { maxLength: 3 }),
    achievements: fc.array(achievementArb, { maxLength: 4 })
})

const educationArb = fc.record({
    degreeEn: safeString(2, 160),
    degreeRu: safeString(2, 160),
    institutionEn: safeString(2, 200),
    institutionRu: safeString(2, 200),
    periodEn: safeString(1, 80),
    periodRu: safeString(1, 80)
})

const languageArb = fc.record({
    languageEn: safeString(2, 80),
    languageRu: safeString(2, 80),
    levelEn: safeString(1, 80),
    levelRu: safeString(1, 80)
})

const skillArb = fc.record({
    textEn: safeString(1, 160),
    textRu: safeString(1, 160)
})

const skillGroupArb = fc.record({
    titleEn: safeString(2, 120),
    titleRu: safeString(2, 120),
    skills: fc.array(skillArb, { maxLength: 5 })
})

const profileArb: fc.Arbitrary<ProfileAdmin> = fc.record({
    fullName: safeString(2, 120),
    titleEn: safeString(2, 160),
    titleRu: safeString(2, 160),
    headlineEn: safeString(2, 255),
    headlineRu: safeString(2, 255),
    summaryEn: safeString(10, 4000),
    summaryRu: safeString(10, 4000),
    locationEn: safeString(2, 120),
    locationRu: safeString(2, 120),
    experienceYears: fc.integer({
        min: PROFILE_LIMITS.experienceYears.min,
        max: PROFILE_LIMITS.experienceYears.max
    }),
    cvUrlEn: fc.constantFrom('/cv/en.pdf', 'https://example.com/cv/en.pdf'),
    cvUrlRu: fc.constantFrom('/cv/ru.pdf', 'https://example.com/cv/ru.pdf'),
    contacts: fc.array(contactArb, { maxLength: 5 }),
    experience: fc.array(experienceArb, { maxLength: 3 }),
    education: fc.array(educationArb, { maxLength: 3 }),
    languages: fc.array(languageArb, { maxLength: 3 }),
    skillGroups: fc.array(skillGroupArb, { maxLength: 3 })
})

describe('parseProfileInput: инварианты', () => {
    it('принимает любой сгенерированный валидный профиль', () => {
        fc.assert(
            fc.property(profileArb, profile => {
                const result = parseProfileInput(profile)

                expect(result.ok).toBe(true)
                if (!result.ok) return

                expect(result.value.fullName).toBe(profile.fullName.trim())
                expect(result.value.experienceYears).toBe(profile.experienceYears)
                expect(result.value.contacts.map(contact => contact.kind)).toEqual(
                    profile.contacts.map(contact => contact.kind)
                )
                expect(result.value.experience).toHaveLength(profile.experience.length)
                expect(result.value.education).toHaveLength(profile.education.length)
                expect(result.value.languages).toHaveLength(profile.languages.length)
                expect(result.value.skillGroups).toHaveLength(profile.skillGroups.length)

                for (const [index, group] of profile.skillGroups.entries()) {
                    expect(result.value.skillGroups[index]?.skills).toHaveLength(group.skills.length)
                }
            })
        )
    })

    it('не бросает на произвольном входе и соблюдает контракт результата', () => {
        fc.assert(
            fc.property(fc.anything(), payload => {
                const result = parseProfileInput(payload)

                if (!result.ok) {
                    expect(Object.keys(result.errors).length).toBeGreaterThan(0)

                    return
                }

                expect(Number.isInteger(result.value.experienceYears)).toBe(true)
                expect(result.value.experienceYears).toBeGreaterThanOrEqual(
                    PROFILE_LIMITS.experienceYears.min
                )
                expect(result.value.experienceYears).toBeLessThanOrEqual(
                    PROFILE_LIMITS.experienceYears.max
                )

                expect(result.value.contacts.length).toBeLessThanOrEqual(
                    PROFILE_LIMITS.contacts.max
                )
                expect(result.value.experience.length).toBeLessThanOrEqual(
                    PROFILE_LIMITS.experience.max
                )
                expect(result.value.education.length).toBeLessThanOrEqual(
                    PROFILE_LIMITS.education.max
                )
                expect(result.value.languages.length).toBeLessThanOrEqual(
                    PROFILE_LIMITS.languages.max
                )
                expect(result.value.skillGroups.length).toBeLessThanOrEqual(
                    PROFILE_LIMITS.skillGroups.max
                )

                expect(result.value.experience.every(item => item.links.length <= PROFILE_LIMITS.experience.linksMax)).toBe(true)
                expect(result.value.experience.every(item => item.achievements.length <= PROFILE_LIMITS.experience.achievementsMax)).toBe(true)
                expect(result.value.skillGroups.every(group => group.skills.length <= PROFILE_LIMITS.skillGroups.skillsMax)).toBe(true)

                for (const contact of result.value.contacts) {
                    expect(['email', 'phone', 'telegram', 'github', 'linkedin']).toContain(
                        contact.kind
                    )
                }

                const textValues = [
                    result.value.fullName,
                    result.value.titleEn,
                    result.value.titleRu,
                    result.value.headlineEn,
                    result.value.headlineRu,
                    result.value.summaryEn,
                    result.value.summaryRu,
                    result.value.locationEn,
                    result.value.locationRu,
                    result.value.cvUrlEn,
                    result.value.cvUrlRu
                ]

                for (const value of textValues) expect(value).toBe(value.trim())
            })
        )
    })
})
