import { describe, expect, it } from 'vitest'
import { STACK_PRIORITY, sortStacks } from '@/features/projects-filter/model/stackPriority'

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

    it('не добавляет теги, которых нет в данных', () => {
        expect(sortStacks(['JavaScript'], collator)).toEqual(['JavaScript'])
    })

    it('приоритет покрывает основной стек', () => {
        expect(STACK_PRIORITY.slice(0, 4)).toEqual(['Nuxt 3', 'Nuxt 2', 'Vue 3', 'Vue 2'])
    })
})
