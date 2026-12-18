import Joi from 'joi'
import Boom from '@hapi/boom'
import { buildSuggestions } from '#server/common/components/autocomplete/helpers/build-suggestions.js'
import { sortByName } from '#server/common/helpers/sort/sort-by-name.js'
import { fetchTestSuites } from '#server/common/helpers/fetch/fetch-entities.js'

export const typeaheadController = {
  options: {
    id: 'testSuites/typeahead',
    validate: {
      query: Joi.object({
        testSuite: Joi.string().allow(''),
        testSuite_text: Joi.string().allow('')
      }),
      failAction: () => Boom.boomify(Boom.notFound())
    }
  },
  handler: async (request, h) => {
    const { testSuite_text: value } = request.query

    const testSuites = await fetchTestSuites({
      name: value
    })

    const suggestions = buildSuggestions(
      testSuites
        .filter(({ name }) => name.includes(value.toLowerCase()))
        .map(({ name }) => name)
        .slice(0, 50) // TODO: Use pagination once implemented for the page
        .sort(sortByName)
        .map((name) => ({
          text: name,
          value: name
        })),
      false
    )

    return h.view('test-suites/views/typeahead', {
      value,
      suggestions,
      suggestionText: value
    })
  }
}
