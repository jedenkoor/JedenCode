import { defineEventHandler, readBody, setResponseStatus } from 'h3'
import { checkIsProjectSlugTaken, createAdminProject } from '../../../repositories/admin/projects'
import { checkIsAllowedOrigin, setAdminNoStore } from '../../../utils/admin/request'
import { parseProjectInput } from '../../../utils/admin/projectInput'

/** Создание проекта из админки */
export default defineEventHandler(async event => {
    setAdminNoStore(event)

    if (!checkIsAllowedOrigin(event)) {
        setResponseStatus(event, 403)

        return { ok: false, error: 'forbidden' }
    }

    const body = await readBody(event).catch(() => null)
    const parsed = parseProjectInput(body)

    if (!parsed.ok) {
        setResponseStatus(event, 400)

        return { ok: false, errors: parsed.errors }
    }

    if (await checkIsProjectSlugTaken(parsed.value.slug)) {
        setResponseStatus(event, 409)

        return { ok: false, error: 'slugTaken' }
    }

    const created = await createAdminProject(parsed.value)

    setResponseStatus(event, 201)

    return created
})
