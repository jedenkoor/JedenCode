import { defineEventHandler } from 'h3'
import { loadAdminProfile } from '../../repositories/admin/profile'
import { setAdminNoStore } from '../../utils/admin/request'

/** Полный профиль для админки: обе локали и все записи, включая черновики */
export default defineEventHandler(async event => {
    setAdminNoStore(event)

    return loadAdminProfile()
})
