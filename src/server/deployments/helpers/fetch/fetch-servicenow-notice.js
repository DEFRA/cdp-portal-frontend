import { config } from '#config/config.js'
import { fetchJson } from '#server/common/helpers/fetch/fetch-json.js'
import { createLogger } from '#server/common/helpers/logging/logger.js'

const portalBackendUrl = config.get('portalBackendUrl')
const logger = createLogger()

// A failed lookup means no notice: it must never break the page
export async function isServiceNowNoticeOn(environment) {
  const endpoint = `${portalBackendUrl}/servicenow/notice?environment=${encodeURIComponent(environment)}`

  try {
    const { payload } = await fetchJson(endpoint)
    return payload?.show === true
  } catch (error) {
    logger.error(
      error,
      `Failed to read the ServiceNow notice for ${environment}`
    )
    return false
  }
}
