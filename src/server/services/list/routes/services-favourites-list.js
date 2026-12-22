import Joi from 'joi'
import Boom from '@hapi/boom'

// TODO: Rename file to services-list

import { buildServicesFavouritesTableData } from '../helpers/build-services-favourites-table-data.js'
import { servicesInfoToDataList } from '../transformers/services-info-to-data-list.js'
import { buildAllServicesTableData } from '../helpers/build-all-services-table-data.js'
import { getUserTeamIds } from '#server/common/helpers/user/get-users-teams.js'
import { userIsAdminOrBetaTester } from '#server/common/helpers/user/user-is-admin-or-beta-tester.js'
import { isXhr } from '#server/common/helpers/is-xhr.js'

const servicesFavouritesListRoute = {
  options: {
    id: 'services',
    validate: {
      query: Joi.object({
        service: Joi.string().allow(''),
        service_text: Joi.string().allow(''),
        teamId: Joi.array().items(Joi.string().allow('')).single(),
        page: Joi.number(),
        size: Joi.number()
      }),
      failAction: () => Boom.boomify(Boom.notFound())
    }
  },
  handler: async (request, h) => {
    const userScopes = request.auth.credentials?.scope ?? []
    const isAuthenticated = request.auth.isAuthenticated
    const isAdmin = request.auth?.credentials?.isAdmin
    const service = request.query.service_text ?? request.query.service
    const teamId = request.query.teamId
    const isAdminOrBetaTester = userIsAdminOrBetaTester(userScopes)

    if (!teamId && !isXhr(request) && !isAdmin && isAdminOrBetaTester) {
      const userTeamIds = getUserTeamIds(userScopes)
      return h.redirect(
        request.routeLookup('services', {
          query: { service, teamId: userTeamIds }
        })
      )
    }

    const { rows, servicesCount, filters } = isAdminOrBetaTester
      ? await buildAllServicesTableData({ service, teamId, userScopes })
      : await buildServicesFavouritesTableData({
          service,
          teamId,
          userScopes
        })
    const path = '/services'

    return h.view('services/list/views/list', {
      pageTitle:
        isAuthenticated && !isAdminOrBetaTester ? 'My Services' : 'Services',
      caption: isAuthenticated && !isAdminOrBetaTester ? 'My' : null,
      action: path,
      clear: path,
      query: request.query,
      isAdminOrBetaTester,
      xhrElement: 'my-services',
      tableData: {
        headers: [
          { id: 'owner', classes: 'app-entity-table__cell--owned' },
          { id: 'service', text: 'Service', width: '23' },
          { id: 'team', text: 'Team', width: '22' },
          { id: 'type', text: 'Type', width: '10' },
          { id: 'github-url', text: 'GitHub Repository', width: '30' },
          { id: 'created', text: 'Created', width: '15' }
        ],
        rows,
        noResult: 'No services found',
        isInverse: true,
        isWide: true
      },
      serviceFilters: filters.service,
      teamFilters: filters.team,
      servicesInfo: servicesInfoToDataList(
        isAdminOrBetaTester ? rows.length : servicesCount
      )
    })
  }
}

export { servicesFavouritesListRoute }
