import { defineEventHandler } from 'h3'
import { listAdminProjects } from '../../../repositories/admin/projects'
import { setAdminNoStore } from '../../../utils/admin/request'

/** Список всех проектов для админки: черновики тоже попадают в ответ */
export default defineEventHandler(async event => {
    setAdminNoStore(event)

    return listAdminProjects()
})
