import { getDependencyDependents } from './DependencyService.js'

describe('#getDependencyDependents', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test('sends versionBelow as the ltVersion filter', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response('[]', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)

    await getDependencyDependents('binary', 'node', { versionBelow: '22.0.0' })

    const [url] = fetchMock.mock.calls[0]
    expect(url.pathname).toBe('/dependencies/binary/node/dependents')
    expect(url.searchParams.get('ltVersion')).toBe('22.0.0')
  })
})
