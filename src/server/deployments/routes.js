import { provideTabs } from './helpers/provide-tabs.js'
import { deploymentController } from './controllers/deployment.js'
import { deploymentsListController } from './controllers/deployments-list.js'
import { databaseUpdateController } from './controllers/database-update.js'
import { retryChangeRecordController } from './controllers/retry-change-record.js'
import { servicesTypeaheadRoute } from './controllers/services-typeahead.js'

const deployments = {
  plugin: {
    name: 'deployments',
    register: (server) => {
      server.ext([
        {
          type: 'onPostHandler',
          method: provideTabs,
          options: {
            sandbox: 'plugin'
          }
        }
      ])

      server.route([
        {
          method: 'GET',
          path: '/deployments',
          options: {
            id: 'deployments'
          },
          handler: (_, h) => {
            return h.redirect('/deployments/dev')
          }
        },
        {
          method: 'GET',
          path: '/deployments/{environment}',
          ...deploymentsListController
        },
        {
          method: 'GET',
          path: '/deployments/{environment}/typeahead',
          ...servicesTypeaheadRoute
        },
        {
          method: 'GET',
          path: '/deployments/{environment}/{deploymentId}',
          ...deploymentController
        },
        {
          method: 'POST',
          path: '/deployments/{environment}/{deploymentId}/change-record/retry',
          ...retryChangeRecordController
        },
        {
          method: 'GET',
          path: '/deployments/database-updates/{environment}/{migrationId}',
          ...databaseUpdateController
        }
      ])
    }
  }
}

export { deployments }
