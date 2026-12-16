import Joi from 'joi'
import Boom from '@hapi/boom'

import { formatText } from '#config/nunjucks/filters/filters.js'
import { fetchTestRun } from '../../helpers/fetch/fetch-test-run.js'
import { orderedEnvironments } from '@defra/cdp-validation-kit'
import { config } from '#config/config.js'
import { signReportAuthCookie } from '../../helpers/sign-report-auth-cookie.js'
import { reportAuthCookieName } from '../../helpers/report-auth-cookie.js'

const encodePath = (path) => path.split('/').map(encodeURIComponent).join('/')

export const testResultsController = {
  options: {
    auth: {
      mode: 'required'
    },
    validate: {
      params: Joi.object({
        environment: Joi.string().valid(...orderedEnvironments),
        serviceId: Joi.string(),
        runId: Joi.string(),
        assetPath: Joi.string().required(),
        tag: Joi.string().required()
      }),
      failAction: () => Boom.boomify(Boom.notFound())
    }
  },
  handler: async (request, h) => {
    const environment = request.params.environment
    const serviceId = request.params.serviceId
    const runId = request.params.runId
    const assetPath = request.params.assetPath
    const tag = request.params.tag
    const reportInfo = `${formatText(environment)} - ${tag} report`
    const testRun = await fetchTestRun(request.params.runId)
    const { secret, ttl } = config.get('testReportsAuthCookie')
    const reportAuthCookie = signReportAuthCookie({
      oid: request.auth.credentials.id,
      environment,
      suite: serviceId,
      runId,
      ttl,
      secret
    })
    const runPath = `/${encodePath(`${environment}/${serviceId}/${runId}`)}/`
    const reportUrl = `${config.get('testReportsUrl')}${runPath}${encodePath(assetPath)}`

    return h
      .view('test-suites/views/test-results', {
        pageTitle: `${serviceId} - ${reportInfo}`,
        heading: serviceId,
        environment,
        serviceId,
        reportUrl,
        failureReasons: testRun?.failureReasons ?? [],
        breadcrumbs: [
          {
            text: 'Test suites',
            href: '/test-suites'
          },
          {
            text: serviceId,
            href: `/test-suites/${serviceId}`
          },
          {
            text: reportInfo
          }
        ]
      })
      .state(reportAuthCookieName, reportAuthCookie, { path: runPath, ttl })
  }
}
