import { buildOptions } from '../../../common/helpers/options/build-options.js'
import { fetchEntities } from '../../../common/helpers/fetch/fetch-entities.js'
import { sortByName } from '../../../common/helpers/sort/sort-by-name.js'
import { checkFeatureToggle } from '../../features/helpers/check-feature-toggle.js'
import { entityStatuses } from '@defra/cdp-validation-kit/src/constants/entities.js'

const decommissionFormController = {
  options: {
    id: 'admin/decommissions/start',
    pre: [checkFeatureToggle]
  },
  handler: async (request, h) => {
    const entities = await fetchEntities({ status: entityStatuses.created })

    const entityNames =
      entities
        .map((e) => e.name)
        .toSorted(sortByName)
        .map((entityName) => ({ value: entityName, text: entityName })) ?? []

    const repositoriesOptions = buildOptions(entityNames)

    return h.view('admin/decommissions/views/decommission-form', {
      pageTitle: 'Decommission Microservices and Test-Suites',
      repositoriesOptions,
      splitPaneBreadcrumbs: [
        {
          text: 'Admin',
          href: '/admin'
        },
        {
          text: 'Decommissions',
          href: '/admin/decommissions'
        },
        {
          text: 'Decommission'
        }
      ]
    })
  }
}

export { decommissionFormController }
