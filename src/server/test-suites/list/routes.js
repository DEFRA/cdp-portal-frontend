import { testSuiteListController } from './controller.js'
import { typeaheadController } from './typeahead.js'

const listTestSuites = {
  plugin: {
    name: 'listTestSuite',
    register: (server) => {
      server.route([
        {
          method: 'GET',
          path: '/test-suites',
          ...testSuiteListController
        },
        {
          method: 'GET',
          path: '/test-suites/typeahead',
          ...typeaheadController
        }
      ])
    }
  }
}

export { listTestSuites }
