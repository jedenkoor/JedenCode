import { defineEventHandler, setResponseStatus } from 'h3'
import { findAdminProjectById } from '../../../repositories/admin/projects'
import { readNumericIdParam, setAdminNoStore } from '../../../utils/admin/request'

/** Один проект для формы редактирования */
export default defineEventHandler(async event => {
    setAdminNoStore(event)

    const id = readNumericIdParam(event)

    if (!id) {
        setResponseStatus(event, 400)

        return { ok: false, error: 'invalidId' }
    }

    const project = await findAdminProjectById(id)

    if (!project) {
        setResponseStatus(event, 404)

        return { ok: false, error: 'notFound' }
    }

    return project
})
