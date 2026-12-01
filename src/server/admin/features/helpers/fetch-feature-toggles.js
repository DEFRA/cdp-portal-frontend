import { statusCodes } from '@defra/cdp-validation-kit'

import { fetchJson } from '../../../common/helpers/fetch/fetch-json.js'
import { config } from '#config/config.js'
import { createLogger } from '#server/common/helpers/logging/logger.js'

const portalBackendUrl = config.get('portalBackendUrl')
const logger = createLogger()

export async function fetchFeatureToggles() {
  const endpoint = `${portalBackendUrl}/feature-toggles`

  const { payload } = await fetchJson(endpoint)
  return payload
}

export async function updateFeatureToggle(featureToggleId, active) {
  const endpoint = `${portalBackendUrl}/feature-toggles/${featureToggleId}/${active}`

  await fetchJson(endpoint, {
    method: 'put'
  })
}

export async function isFeatureToggleActiveForPath(requestPath) {
  const endpoint = `${portalBackendUrl}/feature-toggles/${encodeURIComponent(requestPath)}`

  const { payload } = await fetchJson(endpoint)
  return payload
}

// For toggles used as a plain on/off flag. A missing toggle counts as off, and so does a failed lookup: a flag only
// adds a notice, so it must never break the page
export async function isFeatureToggleActive(featureToggleId) {
  const endpoint = `${portalBackendUrl}/feature-toggles?id=${encodeURIComponent(featureToggleId)}`

  try {
    const { payload } = await fetchJson(endpoint)
    return payload?.active === true
  } catch (error) {
    if (error?.output?.statusCode !== statusCodes.notFound) {
      logger.error(error, `Failed to read feature toggle ${featureToggleId}`)
    }
    return false
  }
}
