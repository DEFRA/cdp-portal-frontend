import Joi from 'joi'
import Boom from '@hapi/boom'
import { iframeS3FileHandler } from '../../helpers/iframe-s3-file-handler.js'
import { orderedEnvironments } from '@defra/cdp-validation-kit'
import { defaultOptions } from '#server/plugins/content-security-policy.js'

const testSuiteReportController = {
  options: {
    validate: {
      params: Joi.object({
        environment: Joi.string().valid(...orderedEnvironments),
        serviceId: Joi.string(),
        runId: Joi.string(),
        assetPath: Joi.string().required()
      }),
      failAction: () => Boom.boomify(Boom.notFound())
    },
    plugins: {
      blankie: {
        ...defaultOptions,
        scriptSrc: [...defaultOptions.scriptSrc, 'data:', 'unsafe-inline'],
        styleSrc: [...defaultOptions.styleSrc, 'data:'],
        fontSrc: [...defaultOptions.fontSrc, 'data:'],
        imgSrc: [...defaultOptions.imgSrc, 'data:'],
        connectSrc: [...defaultOptions.connectSrc, 'data:'],
        generateNonces: false
      }
    }
  },
  handler: async (request, h) => {
    const key = decodeURIComponent(
      `${request.params.serviceId}/${request.params.runId}/${request.params.assetPath}`
    )
    const bucket = `cdp-${request.params.environment}-test-results`

    return iframeS3FileHandler(
      request,
      h,
      {
        key,
        bucket,
        folder: `${request.params.serviceId}/${request.params.runId}/`
      },
      key,
      bucket
    )
  }
}

export { testSuiteReportController }
