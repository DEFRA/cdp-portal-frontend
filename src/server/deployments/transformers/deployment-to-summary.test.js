import { transformDeploymentToSummary } from './deployment-to-summary.js'
import { deploymentFixture } from '../../../__fixtures__/deployments/deployment.js'

const changeRecordRow = (summary) =>
  summary.rows.find((row) => row.key.text === 'Change Record')

describe('#transformDeploymentToSummary', () => {
  const failedDeployment = {
    ...deploymentFixture,
    changeRecord: { state: 'failed', retryable: true }
  }

  test('Shows the Retry button to owners when the change request failed', () => {
    const row = changeRecordRow(
      transformDeploymentToSummary(failedDeployment, {
        canRetryChangeRecord: true,
        csrfToken: 'token'
      })
    )

    expect(row.value.html).toContain(
      `action="/deployments/dev/${deploymentFixture.cdpDeploymentId}/change-record/retry"`
    )
    expect(row.value.html).toContain('Retry change request')
  })

  test('Hides the Retry button from users who cannot retry', () => {
    const row = changeRecordRow(transformDeploymentToSummary(failedDeployment))

    expect(row.value.html).toContain('Failed')
    expect(row.value.html).not.toContain('Retry change request')
  })

  test('Has no Change Record row where there are no change requests', () => {
    expect(
      changeRecordRow(transformDeploymentToSummary(deploymentFixture))
    ).toBeUndefined()
  })
})
