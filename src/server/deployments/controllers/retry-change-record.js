import Boom from '@hapi/boom'
import Joi from 'joi'
import { orderedEnvironments } from '@defra/cdp-validation-kit'

import { config } from '#config/config.js'
import { sessionNames } from '#server/common/constants/session-names.js'
import { allEnvironmentsOnlyForAdmin } from '#server/common/helpers/ext/all-environments-only-for-admin.js'

const portalBackendUrl = config.get('portalBackendUrl')

// Sends a failed ServiceNow change request again. The backend checks the user owns the service and that nothing
// automatic will create the change request any more.
export const retryChangeRecordController = {
  options: {
    id: 'post:deployments/{environment}/{deploymentId}/change-record/retry',
    auth: {
      mode: 'required'
    },
    ext: {
      onPostAuth: [allEnvironmentsOnlyForAdmin]
    },
    validate: {
      params: Joi.object({
        environment: Joi.string().valid(...orderedEnvironments),
        deploymentId: Joi.string().required()
      }),
      payload: Joi.object({
        service: Joi.string().required()
      }).unknown(true),
      failAction: () => Boom.boomify(Boom.badRequest())
    }
  },
  handler: async (request, h) => {
    const { environment, deploymentId } = request.params
    const { service } = request.payload

    try {
      await request.authedFetchJson(
        `${portalBackendUrl}/entities/${encodeURIComponent(service)}/deployments/${encodeURIComponent(deploymentId)}/servicenow-change-request/retry`,
        { method: 'post' }
      )

      request.yar.flash(sessionNames.notifications, {
        text: 'Retrying the change request. Refresh the page to see its status.',
        type: 'success'
      })

      request.audit.sendMessage({
        event: `ServiceNow change request retried for ${service} deployment ${deploymentId} in ${environment}`,
        data: { service, environment, deploymentId }
      })
    } catch (error) {
      request.logger.error({ error }, 'ServiceNow change request retry failed')
      request.yar.flash(
        sessionNames.globalValidationFailures,
        error?.data?.payload?.message ?? error.message
      )
    }

    // Top of the page, where the success or error message is shown
    return h.redirect(`/deployments/${environment}/${deploymentId}`)
  }
}
