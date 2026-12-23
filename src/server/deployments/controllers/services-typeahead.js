import Joi from 'joi'
import Boom from '@hapi/boom'
import { buildSuggestions } from '#server/common/components/autocomplete/helpers/build-suggestions.js'
import { sortByName } from '#server/common/helpers/sort/sort-by-name.js'
import { fetchFilters } from '#server/common/helpers/fetch/fetch-filters.js'
import { entityTypes, userIdValidation } from '@defra/cdp-validation-kit'

export const servicesTypeaheadRoute = {
  options: {
    id: 'deployments/typeahead',
    validate: {
      query: Joi.object({
        service: Joi.string().allow(''),
        service_text: Joi.string().allow(''),
        user: userIdValidation.allow('').optional(),
        status: Joi.string().allow(''),
        teamId: Joi.array().items(Joi.string().allow('')).single(),
        team: Joi.array().items(Joi.string().allow('')).single(), // Support old query name as well
        kind: Joi.string().allow(''),
        page: Joi.number(),
        size: Joi.number()
      }),
      failAction: () => Boom.boomify(Boom.notFound())
    }
  },
  handler: async (request, h) => {
    const { service_text: value } = request.query

    const { entities } = await fetchFilters({
      type: entityTypes.microservice,
      status: ['Created', 'Creating']
    })

    const suggestions = buildSuggestions(
      entities
        .filter((serviceName) => serviceName.includes(value.toLowerCase()))
        .slice(0, 50) // TODO: Use pagination once implemented for the page
        .sort(sortByName)
        .map((serviceName) => ({
          text: serviceName,
          value: serviceName
        })),
      false
    )

    return h.view('deployments/views/services-typeahead', {
      value,
      suggestions,
      suggestionText: value
    })
  }
}
