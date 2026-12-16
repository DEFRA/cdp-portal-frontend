import { testSuiteRunsController } from './controllers/test-suite-runs.js'
import { stopTestSuiteController } from './controllers/stop-test-suite.js'
import { testResultsController } from './controllers/test-results.js'
import { runningTestsController } from './controllers/running-tests.js'
import { testSuiteRunController } from '#server/test-suites/test-runs/controllers/test-suite-run.js'
import { registerReportAuthCookie } from '../helpers/report-auth-cookie.js'

const testSuiteRuns = {
  plugin: {
    name: 'testSuitesRuns',
    register: (server) => {
      registerReportAuthCookie(server)

      server.route([
        {
          method: 'POST',
          path: '/test-suites/run',
          ...testSuiteRunsController
        },
        {
          method: 'GET',
          path: '/running-tests',
          ...runningTestsController
        },
        {
          method: 'POST',
          path: '/test-suites/{serviceId}/{runId}/stop',
          ...stopTestSuiteController
        },
        {
          method: 'GET',
          path: '/test-suites/{serviceId}/runs/{runId}',
          ...testSuiteRunController
        },
        {
          method: 'GET',
          path: '/test-suites/test-results/{environment}/{tag}/{serviceId}/{runId}/{assetPath*}',
          ...testResultsController
        }
      ])
    }
  }
}

export { testSuiteRuns }
