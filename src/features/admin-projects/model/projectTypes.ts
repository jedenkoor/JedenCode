import type { ProjectType } from '@/entities/project'

/** Русские подписи типов для админки: публичная часть берёт их из i18n */
export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
    ecommerce: 'Интернет-магазин',
    corporate: 'Корпоративный сайт',
    landing: 'Сайт-визитка',
    'web-service': 'Веб-сервис'
}
