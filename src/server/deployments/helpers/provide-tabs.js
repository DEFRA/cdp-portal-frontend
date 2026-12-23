import { pagination } from '../../common/constants/pagination.js'
import { getEnvironments } from '../../common/helpers/environments/get-environments.js'
import upperFirst from 'lodash/upperFirst.js'

const paginationParams = `?page=${pagination.page}&size=${pagination.size}`

async function provideTabs(request, h) {
  const userSession = request.auth.credentials
  const response = request.response

  if (response.variety === 'view') {
    if (!response.source?.context) {
      response.source.context = {}
    }

    response.source.context.tabDetails = {
      label: 'Deployment tabs',
      enhancement: true
    }

    response.source.context.tabDetails.tabs = getEnvironments(
      userSession?.scope
    ).map((env) => ({
      isActive: request.path.startsWith(`/deployments/${env}`),
      url: `/deployments/${env}${paginationParams}`,
      label: `${upperFirst(env)}`
    }))
  }
  return h.continue
}

export { provideTabs }
