// @vitest-environment nuxt
import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import type { ProfileContact } from '@/entities/profile'
import { ProfileContacts } from '@/widgets/profile'

const contacts: ProfileContact[] = [
    {
        kind: 'email',
        label: 'dev@example.com',
        href: 'mailto:dev@example.com',
        isExternal: false
    },
    {
        kind: 'phone',
        label: '+7 900 000-00-00',
        href: 'tel:+79000000000',
        isExternal: false
    },
    {
        kind: 'github',
        label: 'GitHub',
        href: 'https://github.com/example',
        isExternal: true
    }
]

describe('ProfileContacts', () => {
    it('ставит CV первым и различает внешние и внутренние ссылки', async () => {
        const wrapper = await mountSuspended(ProfileContacts, {
            props: { cvUrl: '/cv/daniil-kuzmin-frontend-developer-en.pdf', contacts }
        })
        const links = wrapper.findAll('a')
        const cvLink = links[0]!

        expect(cvLink.attributes('href')).toBe('/cv/daniil-kuzmin-frontend-developer-en.pdf')
        expect(cvLink.attributes('download')).toBeDefined()
        expect(links.slice(1).map(link => link.attributes('href'))).toEqual([
            'mailto:dev@example.com',
            'tel:+79000000000',
            'https://github.com/example'
        ])
        expect(links[1]!.attributes('target')).toBeUndefined()
        expect(links[2]!.attributes('target')).toBeUndefined()
        expect(links[3]!.attributes('target')).toBe('_blank')
        expect(links[3]!.attributes('rel')).toBe('noopener noreferrer')
    })
})
