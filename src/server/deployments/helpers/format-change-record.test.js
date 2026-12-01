import { formatChangeRecord } from './format-change-record.js'

describe('#formatChangeRecord', () => {
  test('Shows the CHG number once created', () => {
    expect(
      formatChangeRecord({
        state: 'created',
        changeRequestNumber: 'CHG0012345',
        retryable: false
      })
    ).toEqual({ text: 'CHG0012345', retryable: false })
  })

  test('Shows Pending while the deployment is still rolling out', () => {
    expect(formatChangeRecord({ state: 'rollingOut' })).toEqual({
      text: 'Pending',
      class: 'app-tag--purple',
      retryable: false
    })
  })

  test('Shows the attempt in progress', () => {
    expect(formatChangeRecord({ state: 'inProgress', attempt: 1 })).toEqual({
      text: 'Attempt 1',
      class: 'app-tag--purple',
      retryable: false
    })
  })

  test('Shows how many attempts there are once known', () => {
    expect(
      formatChangeRecord({ state: 'inProgress', attempt: 2, maxAttempts: 3 })
    ).toMatchObject({ text: 'Attempt 2 of 3' })
  })

  test('Shows Failed with Retry when the backend says it can be retried', () => {
    expect(formatChangeRecord({ state: 'failed', retryable: true })).toEqual({
      text: 'Failed',
      class: 'govuk-tag--orange',
      retryable: true
    })
  })

  test('Shows Not Requested when the deployment itself failed', () => {
    expect(formatChangeRecord({ state: 'notRequested' })).toEqual({
      text: 'Not Requested',
      class: 'govuk-tag--red',
      retryable: false
    })
  })

  test('Shows no badge for deployments from before change requests went live', () => {
    expect(formatChangeRecord({ state: 'notApplicable' })).toEqual({
      text: '- - -',
      retryable: false
    })
  })

  test('Shows no badge without a change record', () => {
    expect(formatChangeRecord(undefined)).toEqual({
      text: '- - -',
      retryable: false
    })
  })
})
