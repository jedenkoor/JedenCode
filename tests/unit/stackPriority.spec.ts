import { describe, expect, it } from 'vitest'
import { sortStacks } from '@/features/projects-filter/@x/tests'

const collator = new Intl.Collator('en', { sensitivity: 'base' })

describe('sortStacks', () => {
    it('сортирует известные теги по приоритету', () => {
        expect(sortStacks(['jQuery', 'Nuxt 3', 'ModX', 'Vue 2'], collator)).toEqual([
            'Nuxt 3',
            'Vue 2',
            'ModX',
            'jQuery'
        ])
    })

    it('ставит неизвестные теги после известных и сортирует их по алфавиту', () => {
        expect(sortStacks(['Zeta', 'TypeScript', 'alpha', 'Nuxt 3'], collator)).toEqual([
            'Nuxt 3',
            'TypeScript',
            'alpha',
            'Zeta'
        ])
    })
})
