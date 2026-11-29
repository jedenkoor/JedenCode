import { defineEventHandler, setResponseStatus } from 'h3'
import { deleteAdminProject } from '../../../repositories/admin/projects'
import { checkIsAllowedOrigin, readNumericIdParam, setAdminNoStore } from '../../../utils/admin/request'

/** Удаление проекта из админки */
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

    if (!(await deleteAdminProject(id))) {
        setResponseStatus(event, 404)

        return { ok: false, error: 'notFound' }
    }

    return { ok: true }
})
