import type { Profile } from './types'

/** Пустой профиль для состояния загрузки, пока данных с сервера нет. */
export const createEmptyProfile = (): Profile => ({
    fullName: '',
    title: '',
    headline: '',
    summary: '',
    location: '',
    experienceYears: 0,
    contacts: [],
    experience: [],
    education: [],
    languages: [],
    skills: [],
    cvUrl: ''
})
