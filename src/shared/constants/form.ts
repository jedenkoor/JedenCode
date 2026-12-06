/** Код ошибки поля: текст подбирает админка */
export type FormFieldError =
    | 'required'
    | 'tooShort'
    | 'tooLong'
    | 'invalidFormat'
    | 'invalidType'
    | 'tooMany'

/** Ошибки по пути поля: `slug` или `experience.0.company` */
export type FormFieldErrors = Partial<Record<string, FormFieldError>>
