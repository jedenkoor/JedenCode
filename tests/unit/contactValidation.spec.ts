import { describe, expect, it } from 'vitest'
import { CONTACT_LIMITS } from '@/shared/constants'
import { parseContactInput } from '../../server/utils/contactValidation'

const valid = {
    name: 'Даниил',
    contact: 'test@example.com',
    message: 'Здравствуйте! Хочу обсудить проект.'
}

describe('parseContactInput', () => {
    it('принимает корректные данные', () => {
        expect(parseContactInput(valid)).toEqual({ ok: true, value: valid })
    })

    it('обрезает пробелы по краям', () => {
        const result = parseContactInput({
            name: '  Даниил  ',
            contact: ' test@example.com ',
            message: '  Здравствуйте! Хочу обсудить проект.  '
        })

        expect(result).toEqual({ ok: true, value: valid })
    })

    it('требует все поля', () => {
        expect(parseContactInput({})).toEqual({
            ok: false,
            errors: { name: 'required', contact: 'required', message: 'required' }
        })
    })

    it('считает строку из пробелов пустой', () => {
        expect(parseContactInput({ name: '   ', contact: '   ', message: '   ' })).toEqual({
            ok: false,
            errors: { name: 'required', contact: 'required', message: 'required' }
        })
    })

    it('отклоняет не-объект', () => {
        expect(parseContactInput(null)).toEqual({
            ok: false,
            errors: { name: 'required', contact: 'required', message: 'required' }
        })
        expect(parseContactInput('строка')).toEqual({
            ok: false,
            errors: { name: 'required', contact: 'required', message: 'required' }
        })
        expect(parseContactInput([valid])).toEqual({
            ok: false,
            errors: { name: 'required', contact: 'required', message: 'required' }
        })
    })

    it('ругается на слишком короткие значения', () => {
        const result = parseContactInput({ name: 'Я', contact: 'abc', message: 'коротко' })

        expect(result).toEqual({
            ok: false,
            errors: { name: 'tooShort', contact: 'tooShort', message: 'tooShort' }
        })
    })

    it('ругается на слишком длинные значения', () => {
        const result = parseContactInput({
            name: 'a'.repeat(CONTACT_LIMITS.name.max + 1),
            contact: 'a'.repeat(CONTACT_LIMITS.contact.max + 1),
            message: 'a'.repeat(CONTACT_LIMITS.message.max + 1)
        })

        expect(result).toEqual({
            ok: false,
            errors: { name: 'tooLong', contact: 'tooLong', message: 'tooLong' }
        })
    })

    it('принимает значения ровно по границам', () => {
        const result = parseContactInput({
            name: 'a'.repeat(CONTACT_LIMITS.name.min),
            contact: 'a'.repeat(CONTACT_LIMITS.contact.min),
            message: 'a'.repeat(CONTACT_LIMITS.message.min)
        })

        expect(result.ok).toBe(true)

        const maxResult = parseContactInput({
            name: 'a'.repeat(CONTACT_LIMITS.name.max),
            contact: 'a'.repeat(CONTACT_LIMITS.contact.max),
            message: 'a'.repeat(CONTACT_LIMITS.message.max)
        })

        expect(maxResult.ok).toBe(true)
    })

    it('отклоняет управляющие символы', () => {
        const result = parseContactInput({ ...valid, message: 'Здравствуйте\u0000 мир!' })

        expect(result).toEqual({ ok: false, errors: { message: 'invalidChars' } })
    })

    it('разрешает переводы строк и табуляцию в сообщении', () => {
        const result = parseContactInput({ ...valid, message: 'Строка раз\nСтрока два\tс табом' })

        expect(result.ok).toBe(true)
    })

    it('игнорирует лишние поля', () => {
        const result = parseContactInput({ ...valid, role: 'admin', token: 'secret' })

        expect(result).toEqual({ ok: true, value: valid })
    })

    it('возвращает ошибки только по невалидным полям', () => {
        const result = parseContactInput({ ...valid, contact: 'abc' })

        expect(result).toEqual({ ok: false, errors: { contact: 'tooShort' } })
    })
})
