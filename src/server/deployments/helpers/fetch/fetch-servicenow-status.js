import { config } from '#config/config.js'
import { fetchJson } from '#server/common/helpers/fetch/fetch-json.js'
import { createLogger } from '#server/common/helpers/logging/logger.js'

const portalBackendUrl = config.get('portalBackendUrl')
const logger = createLogger()

// Whether the backend has worked out from recent change request outcomes that ServiceNow is down in this environment.
// A failed lookup counts as not down: the notice must never break the page
export async function isServiceNowDown(environment) {
  const endpoint = `${portalBackendUrl}/servicenow/status?environment=${encodeURIComponent(environment)}`

  try {
    const { payload } = await fetchJson(endpoint)
    return payload?.status === 'down'
  } catch (error) {
    logger.error(error, `Failed to read ServiceNow status for ${environment}`)
    return false
  }
}
