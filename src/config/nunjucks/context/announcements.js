import { config } from '../../config.js'
import { renderComponent } from '#server/common/helpers/nunjucks/render-component.js'
import { fetchActiveBreakGlass } from '#server/admin/permissions/helpers/fetchers.js'
import { isFeatureToggleActive } from '#server/admin/features/helpers/fetch-feature-toggles.js'
import { isServiceNowDown } from '#server/deployments/helpers/fetch/fetch-servicenow-status.js'

/**
 * Retrieves the support channel URL from the configuration.
 * @type {string}
 */
const supportChannel = config.get('supportChannel')

const serviceNowDownToggleId = 'servicenow-down'
const serviceNowAutoDetectionToggleId = 'servicenow-auto-detection'

/**
 * @typedef {object} BreakGlassScope
 * @property {any} scopeId
 * @property {string} scopeName
 * @property {string} [teamId]
 * @property {string} [teamName]
 * @property {Date} [startDate]
 * @property {Date} [endDate]
 */

/**
 * A map containing different announcement messages.
 * @type {Map<string, { html: string } | ((request: import('@hapi/hapi').Request, breakGlass: BreakGlassScope) => { html: string })>}
 */
const announcements = new Map()

announcements.set('unRegisteredUser', (userSession) => ({
  html: `You are not registered on the CDP Portal with the email <em>${userSession?.email}</em>. If you have previously registered on CDP are you logging in with the correct email? If you have not yet registered, contact the Platform team on Slack <a class="app-link app-link--underline" href="${supportChannel}" rel="noopener noreferrer">#cdp-support</a> to register`
}))

announcements.set('isIe', {
  html: `You are using an unsupported browser Internet Explorer. This application will not work as intended in this browser. Use an evergreen browser. If you require further help contact the Platform team via Slack <a class="app-link" href="${supportChannel}" rel="noopener noreferrer">#cdp-support</a>`
})

announcements.set('serviceNowDown', {
  html: "ServiceNow is having problems. Your CDP deployments are not affected, but their change requests may show <strong>Failed</strong> until it's fixed. Retrying may fail until then."
})

announcements.set('hasBreakGlass', (request, breakGlassScope) => {
  const teamHref = request.routeLookup('teams/{teamId}', {
    params: { teamId: breakGlassScope.teamId }
  })
  const teamDetail = `<a class="app-link app-link--underline app-link--text-colour" data-testid="app-link" href="${teamHref}" rel="noopener noreferrer">${breakGlassScope.teamName}</a> team`
  const from = renderComponent('time', {
    datetime: breakGlassScope.startAt,
    withoutTooltip: true
  })
  const end = renderComponent('time', {
    datetime: breakGlassScope.endAt,
    withoutTooltip: true
  })

  if (breakGlassScope.startAt && breakGlassScope.endAt) {
    return {
      html: `You have active break glass for the ${teamDetail}. From ${from} until ${end}`
    }
  }

  if (breakGlassScope.teamName) {
    return {
      html: `You have active break glass for the ${teamDetail}`
    }
  }

  return {
    html: 'You have active break glass'
  }
})

/**
 * Retrieves the appropriate announcements based on the user's authentication status and browser.
 * @param {import('@hapi/hapi').Request} request
 * @param {UserSession} userSession - The user object containing authentication details.
 * @param {boolean} isInternetExplorer - Flag indicating if the user is using Internet Explorer.
 * @returns {Promise<Array<{html: string}>>} - An array of announcement messages.
 */
export async function getAnnouncements({
  request,
  userSession,
  isInternetExplorer
}) {
  const messages = []

  if (
    userSession?.isAuthenticated &&
    !userSession?.isDisabled &&
    !(userSession?.isAdmin || userSession?.isTenant)
  ) {
    const registrationMessage = announcements.get('unRegisteredUser')

    messages.push(registrationMessage(userSession))
  }

  if (isInternetExplorer) {
    messages.push(announcements.get('isIe'))
  }

  if (userSession?.hasBreakGlass) {
    const { activeBreakGlass } = await fetchActiveBreakGlass(request)
    const breakGlassMessage = announcements.get('hasBreakGlass')

    messages.push(breakGlassMessage(request, activeBreakGlass))
  }

  if (
    isServiceNowDeploymentPage(request) &&
    (await isServiceNowNoticeOn(request.params.environment))
  ) {
    messages.push(announcements.get('serviceNowDown'))
  }

  return messages
}

async function isServiceNowNoticeOn(environment) {
  if (await isFeatureToggleActive(serviceNowDownToggleId)) {
    return true
  }

  if (await isFeatureToggleActive(serviceNowAutoDetectionToggleId)) {
    return isServiceNowDown(environment)
  }

  return false
}

const serviceNowEnvironments = ['infra-dev', 'prod']
const serviceNowDeploymentRoutes = [
  '/deployments/{environment}',
  '/deployments/{environment}/{deploymentId}'
]

function isServiceNowDeploymentPage(request) {
  return (
    serviceNowDeploymentRoutes.includes(request?.route?.path) &&
    serviceNowEnvironments.includes(request.params?.environment)
  )
}

/**
 * @import {UserSession} from '../../server/common/helpers/auth/get-user-session.js'
 */
