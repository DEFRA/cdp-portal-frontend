import { getDependencyDependents } from './DependencyService.js'

describe('#getDependencyDependents', () => {
  let fetchMock

  beforeEach(() => {
    fetchMock = vi.fn().mockResolvedValue(new Response('[]', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  async function requestedUrl(query) {
    await getDependencyDependents('npm', 'axios', query)
    return fetchMock.mock.calls[0][0]
  }

  test('runtime stage searches the run image', async () => {
    const url = await requestedUrl({ stage: 'runtime' })

    expect(url.searchParams.get('stage')).toBe('run')
    expect(url.searchParams.has('excludeStage')).toBe(false)
  })

  test('build time stage searches every image except run', async () => {
    const url = await requestedUrl({ stage: 'buildtime' })

    expect(url.searchParams.get('excludeStage')).toBe('run')
    expect(url.searchParams.has('stage')).toBe(false)
  })

  test('no stage searches every image', async () => {
    const url = await requestedUrl({})

    expect(url.searchParams.has('stage')).toBe(false)
    expect(url.searchParams.has('excludeStage')).toBe(false)
  })
})
