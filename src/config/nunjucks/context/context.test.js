import { vi } from 'vitest'

const mockReadFileSync = vi.fn()
const mockLoggerError = vi.fn()

vi.mock('node:fs', async () => {
  const nodeFs = await import('node:fs')

  return {
    ...nodeFs,
    readFileSync: () => mockReadFileSync()
  }
})
vi.mock('../../../server/common/helpers/logging/logger.js', () => ({
  createLogger: () => ({ error: (...args) => mockLoggerError(...args) })
}))
vi.mock(import('#config/config.js'), async (importOriginal) => {
  const originalModule = await importOriginal()
  return {
    config: {
      get(key) {
        if (key === 'isProduction') return true
        return originalModule.config.get(key)
      }
    }
  }
})

const mockRequest = {
  path: '/',
  headers: { 'user-agent': '' },
  hasScope: () => false,
  routeLookup: () => ''
}

describe('context and cache', () => {
  beforeEach(() => {
    mockReadFileSync.mockReset()
    mockLoggerError.mockReset()
    vi.resetModules()
  })

  describe('#context', () => {
    describe('When Vite manifest file read succeeds', () => {
      let contextImport
      let contextResult

      beforeAll(async () => {
        contextImport = await import('./context.js')
      })

      beforeEach(async () => {
        // Return JSON string
        mockReadFileSync.mockReturnValue(`{
        "application.js": "javascripts/application.js",
        "stylesheets/application.scss": "stylesheets/application.css"
      }`)

        contextResult = await contextImport.context(mockRequest)
      })

      describe('With valid asset path', () => {
        test('Should provide expected asset path', () => {
          expect(contextResult.getAssetPath('application.js')).toBe(
            '/public/application.js'
          )
        })
      })

      describe('With invalid asset path', () => {
        test('Should provide expected asset', () => {
          expect(contextResult.getAssetPath('an-image.png')).toBe(
            '/public/an-image.png'
          )
        })
      })
    })
  })

  describe('#context cache', () => {
    describe('Vite manifest file cache', () => {
      let contextImport

      beforeAll(async () => {
        contextImport = await import('./context.js')
      })

      beforeEach(async () => {
        // Return JSON string
        mockReadFileSync.mockReturnValue(`{
          "application.js": "javascripts/application.js",
          "stylesheets/application.scss": "stylesheets/application.css"
        }`)

        await contextImport.context(mockRequest)
      })

      test('Should use cache', () => {
        expect(mockReadFileSync).not.toHaveBeenCalled()
      })
    })
  })

  describe('#context announcements', () => {
    const ieUserAgent = 'Mozilla/5.0 (Windows NT 10.0; Trident/7.0)'

    test('Should include announcements on a full page load', async () => {
      const { context } = await import('./context.js')

      const result = await context({
        ...mockRequest,
        headers: { 'user-agent': ieUserAgent }
      })

      expect(result.announcements).toHaveLength(1)
    })

    test('Should skip announcements on a background (XHR) refresh', async () => {
      const { context } = await import('./context.js')

      const result = await context({
        ...mockRequest,
        headers: {
          'user-agent': ieUserAgent,
          'x-requested-with': 'XMLHttpRequest'
        }
      })

      expect(result.announcements).toEqual([])
    })
  })
})
