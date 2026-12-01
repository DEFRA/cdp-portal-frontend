import nock from 'nock'

import { config } from '#config/config.js'
import { isFeatureToggleActive } from './fetch-feature-toggles.js'

describe('#isFeatureToggleActive', () => {
  const endpoint = new URL(config.get('portalBackendUrl') + '/feature-toggles')
  const mockToggle = () =>
    nock(endpoint.origin)
      .get(endpoint.pathname)
      .query({ id: 'servicenow-down' })

  test('Active toggle is on', async () => {
    mockToggle().reply(200, { id: 'servicenow-down', active: true })

    expect(await isFeatureToggleActive('servicenow-down')).toBe(true)
  })

  test('Inactive toggle is off', async () => {
    mockToggle().reply(200, { id: 'servicenow-down', active: false })

    expect(await isFeatureToggleActive('servicenow-down')).toBe(false)
  })

  test('Missing toggle is off', async () => {
    mockToggle().reply(404)

    expect(await isFeatureToggleActive('servicenow-down')).toBe(false)
  })

  test('Failed lookup is off', async () => {
    mockToggle().replyWithError('connection reset')

    expect(await isFeatureToggleActive('servicenow-down')).toBe(false)
  })
})
