import { defineEventHandler, readBody, setResponseStatus } from 'h3'
import {
    checkIsProjectSlugTaken,
    findAdminProjectById,
    updateAdminProject
} from '../../../repositories/admin/projects'
import { checkIsAllowedOrigin, readNumericIdParam, setAdminNoStore } from '../../../utils/admin/request'
import { parseProjectInput } from '../../../utils/admin/projectInput'

/** Обновление проекта из админки */
export default defineEventHandler(async event => {
    setAdminNoStore(event)

    if (!checkIsAllowedOrigin(event)) {
        setResponseStatus(event, 403)

        return { ok: false, error: 'forbidden' }
    }

    const id = readNumericIdParam(event)

    if (!id) {
        setResponseStatus(event, 400)

        return { ok: false, error: 'invalidId' }
    }

    const body = await readBody(event).catch(() => null)
    const parsed = parseProjectInput(body)

    if (!parsed.ok) {
        setResponseStatus(event, 400)

        return { ok: false, errors: parsed.errors }
    }

    if (!(await findAdminProjectById(id))) {
        setResponseStatus(event, 404)

        return { ok: false, error: 'notFound' }
    }

    if (await checkIsProjectSlugTaken(parsed.value.slug, id)) {
        setResponseStatus(event, 409)

        return { ok: false, error: 'slugTaken' }
    }

    const updated = await updateAdminProject(id, parsed.value)

    if (!updated) {
        setResponseStatus(event, 404)

        return { ok: false, error: 'notFound' }
    }

    return updated
})
