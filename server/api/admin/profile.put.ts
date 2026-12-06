import { defineEventHandler, readBody, setResponseStatus } from 'h3'
import { saveAdminProfile } from '../../repositories/admin/profile'
import { checkIsAllowedOrigin, setAdminNoStore } from '../../utils/admin/request'
import { parseProfileInput } from '../../utils/admin/profileInput'

/** Полная перезапись профиля из админки */
export default defineEventHandler(async event => {
    setAdminNoStore(event)

    if (!checkIsAllowedOrigin(event)) {
        setResponseStatus(event, 403)

        return { ok: false, error: 'forbidden' }
    }

    const body = await readBody(event).catch(() => null)
    const parsed = parseProfileInput(body)

    if (!parsed.ok) {
        setResponseStatus(event, 400)

        return { ok: false, errors: parsed.errors }
    }

    return saveAdminProfile(parsed.value)
})
