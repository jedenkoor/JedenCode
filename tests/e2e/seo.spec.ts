import { expect, test } from './fixtures'

const PAGES = [
    {
        path: '/',
        lang: 'en-US',
        canonical: 'https://jedenkoor.com/',
        en: 'https://jedenkoor.com/',
        ru: 'https://jedenkoor.com/ru',
        xDefault: 'https://jedenkoor.com/',
        locale: 'en_US',
        alternate: 'ru_RU'
    },
    {
        path: '/ru',
        lang: 'ru-RU',
        canonical: 'https://jedenkoor.com/ru',
        en: 'https://jedenkoor.com/',
        ru: 'https://jedenkoor.com/ru',
        xDefault: 'https://jedenkoor.com/',
        locale: 'ru_RU',
        alternate: 'en_US'
    },
    {
        path: '/projects',
        lang: 'en-US',
        canonical: 'https://jedenkoor.com/projects',
        en: 'https://jedenkoor.com/projects',
        ru: 'https://jedenkoor.com/ru/projects',
        xDefault: 'https://jedenkoor.com/projects',
        locale: 'en_US',
        alternate: 'ru_RU'
    },
    {
        path: '/ru/projects',
        lang: 'ru-RU',
        canonical: 'https://jedenkoor.com/ru/projects',
        en: 'https://jedenkoor.com/projects',
        ru: 'https://jedenkoor.com/ru/projects',
        xDefault: 'https://jedenkoor.com/projects',
        locale: 'ru_RU',
        alternate: 'en_US'
    }
]

for (const pageMeta of PAGES) {
    test(`${pageMeta.path}: canonical, hreflang и OG-локаль`, async ({ page }) => {
        const response = await page.goto(pageMeta.path)

        expect(response?.status()).toBe(200)
        await expect(page.locator('html')).toHaveAttribute('lang', pageMeta.lang)
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
            'href',
            pageMeta.canonical
        )
        await expect(page.locator('link[hreflang="en"]')).toHaveAttribute('href', pageMeta.en)
        await expect(page.locator('link[hreflang="ru"]')).toHaveAttribute('href', pageMeta.ru)
        await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute(
            'href',
            pageMeta.xDefault
        )
        await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
            'content',
            pageMeta.locale
        )
        await expect(page.locator('meta[property="og:locale:alternate"]')).toHaveAttribute(
            'content',
            pageMeta.alternate
        )
        await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
            'content',
            'summary_large_image'
        )
        await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.+/)
    })
}

test('JSON-LD описывает Person и WebSite', async ({ page }) => {
    await page.goto('/')

    const raw = await page.locator('script[type="application/ld+json"]').first().textContent()

    expect(raw).toBeTruthy()

    const data = JSON.parse(raw!) as {
        '@context': string
        '@graph': Array<{ '@type': string; url?: string; inLanguage?: string }>
    }
    const types = data['@graph'].map(item => item['@type'])

    expect(data['@context']).toBe('https://schema.org')
    expect(types).toEqual(expect.arrayContaining(['Person', 'WebSite']))
    expect(data['@graph'].find(item => item['@type'] === 'Person')?.url).toBe(
        'https://jedenkoor.com'
    )
    expect(data['@graph'].find(item => item['@type'] === 'WebSite')?.inLanguage).toBe('en-US')
})

test('sitemap и robots ведут на канонический домен', async ({ request }) => {
    const sitemapResponse = await request.get('/sitemap.xml')

    expect(sitemapResponse.status()).toBe(200)
    expect(sitemapResponse.headers()['content-type']).toContain('xml')

    const sitemap = await sitemapResponse.text()
    const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1])

    expect(locations).toEqual([
        'https://jedenkoor.com/',
        'https://jedenkoor.com/projects',
        'https://jedenkoor.com/ru',
        'https://jedenkoor.com/ru/projects'
    ])

    const robotsResponse = await request.get('/robots.txt')
    const robots = await robotsResponse.text()

    expect(robotsResponse.status()).toBe(200)
    expect(robots).toContain('Sitemap: https://jedenkoor.com/sitemap.xml')
})
