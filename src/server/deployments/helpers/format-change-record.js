import { noValue } from '#server/common/constants/no-value.js'

const purple = 'app-tag--purple'

function attemptText({ attempt, maxAttempts }) {
  return maxAttempts
    ? `Attempt ${attempt} of ${maxAttempts}`
    : `Attempt ${attempt}`
}

// The backend works out the state, including when it can be retried. This only picks the badge for it
const badges = {
  rollingOut: () => ({ text: 'Pending', class: purple }),
  notApplicable: () => ({ text: noValue }),
  notRequested: () => ({ text: 'Not Requested', class: 'govuk-tag--red' }),
  inProgress: (changeRecord) => ({
    text: attemptText(changeRecord),
    class: purple
  }),
  created: ({ changeRequestNumber }) => ({ text: changeRequestNumber }),
  failed: () => ({ text: 'Failed', class: 'govuk-tag--orange' })
}

export function formatChangeRecord(changeRecord) {
  const badge = badges[changeRecord?.state]?.(changeRecord) ?? {
    text: noValue
  }

  return { ...badge, retryable: changeRecord?.retryable ?? false }
}
