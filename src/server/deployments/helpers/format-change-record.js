import { config } from '#config/config.js'
import {
  changeRequestStatus,
  deploymentStatus
} from '#server/common/constants/deployment.js'
import { noValue } from '#server/common/constants/no-value.js'
import { changeRequestsFrom } from '#server/common/helpers/environments/get-environments.js'

const replyWindowMs = config.get('changeRequestRecentWindowMs')

const serviceDeploymentCompleted = 'SERVICE_DEPLOYMENT_COMPLETED'

const notApplicable = { text: noValue }
const pending = { text: 'Pending', class: 'app-tag--purple' }
// Nothing automatic will create the change request any more, so the tenant can retry
const failed = { text: 'Failed', class: 'govuk-tag--orange', retryable: true }
const notRequested = { text: 'Not Requested', class: 'govuk-tag--red' }

function attemptBadge(number, maxAttempts) {
  return {
    text: maxAttempts
      ? `Attempt ${number} of ${maxAttempts}`
      : `Attempt ${number}`,
    class: 'app-tag--purple'
  }
}

function isWithinReplyWindow(date) {
  return Boolean(date) && Date.now() - new Date(date).getTime() < replyWindowMs
}

function changeRequestsApply({ environment, created }) {
  const goLive = changeRequestsFrom[environment]
  return Boolean(goLive) && new Date(created) >= new Date(goLive)
}

function badgeBeforeChangeRequest(deployment) {
  const { created, status, lastDeploymentStatus } = deployment
  const isRollingOut = [
    deploymentStatus.requested,
    deploymentStatus.pending
  ].includes(status)

  if (isWithinReplyWindow(created) && isRollingOut) {
    return pending
  }

  if (!changeRequestsApply(deployment)) {
    return notApplicable
  }

  if (lastDeploymentStatus !== serviceDeploymentCompleted) {
    return notRequested
  }

  return isWithinReplyWindow(created) ? attemptBadge(1) : failed
}

function badgeForChangeRequest(changeRequest, created) {
  const { status, changeRequestNumber, attempt, maxAttempts } = changeRequest
  // After a Retry the reply window counts from the new request, not from the deployment
  const sentAt = changeRequest.requestedAt ?? created

  switch (status) {
    case changeRequestStatus.created:
      return { text: changeRequestNumber }

    case changeRequestStatus.failed:
      return failed

    case changeRequestStatus.requested:
      return isWithinReplyWindow(sentAt) ? attemptBadge(1) : failed

    case changeRequestStatus.pending:
      if (!isWithinReplyWindow(sentAt)) {
        return failed
      }
      return attemptBadge(attempt + 1, maxAttempts)

    default:
      return notRequested
  }
}

export function formatChangeRecord(deployment) {
  const changeRequest = deployment.serviceNowChangeRequest

  return changeRequest?.status
    ? badgeForChangeRequest(changeRequest, deployment.created)
    : badgeBeforeChangeRequest(deployment)
}
