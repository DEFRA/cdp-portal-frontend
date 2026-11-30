import { formatChangeRecord } from './format-change-record.js'

const now = new Date('2026-11-26T12:00:00Z')
const minutesAgo = (minutes) =>
  new Date(now.getTime() - minutes * 60 * 1000).toISOString()

const completedDeployment = (overrides = {}) => ({
  environment: 'prod',
  created: minutesAgo(60),
  status: 'running',
  lastDeploymentStatus: 'SERVICE_DEPLOYMENT_COMPLETED',
  ...overrides
})

describe('#formatChangeRecord', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(now)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test('Shows the CHG number once created', () => {
    expect(
      formatChangeRecord(
        completedDeployment({
          serviceNowChangeRequest: {
            status: 'created',
            changeRequestNumber: 'CHG0012345'
          }
        })
      )
    ).toEqual({ text: 'CHG0012345' })
  })

  test('Shows Pending while the deployment is still rolling out', () => {
    expect(
      formatChangeRecord(
        completedDeployment({ status: 'pending', lastDeploymentStatus: null })
      )
    ).toEqual({ text: 'Pending', class: 'app-tag--purple' })
  })

  test('Shows Attempt 1 while the first attempt runs', () => {
    expect(
      formatChangeRecord(
        completedDeployment({
          serviceNowChangeRequest: {
            status: 'requested'
          }
        })
      )
    ).toEqual({ text: 'Attempt 1', class: 'app-tag--purple' })
  })

  test('Shows the next attempt while retrying', () => {
    expect(
      formatChangeRecord(
        completedDeployment({
          serviceNowChangeRequest: {
            status: 'pending',
            attempt: 1,
            maxAttempts: 3
          }
        })
      )
    ).toEqual({ text: 'Attempt 2 of 3', class: 'app-tag--purple' })
  })

  test('Shows Failed when every attempt failed', () => {
    expect(
      formatChangeRecord(
        completedDeployment({
          serviceNowChangeRequest: { status: 'failed' }
        })
      )
    ).toEqual({
      text: 'Failed',
      class: 'govuk-tag--orange',
      retryable: true
    })
  })

  test('Shows Failed when no reply came back in time', () => {
    expect(
      formatChangeRecord(
        completedDeployment({
          created: minutesAgo(26 * 60),
          serviceNowChangeRequest: {
            status: 'pending',
            attempt: 1,
            maxAttempts: 3
          }
        })
      )
    ).toMatchObject({ text: 'Failed' })
  })

  test('Shows Attempt 1 while the first request to GitHub is on its way', () => {
    expect(formatChangeRecord(completedDeployment())).toEqual({
      text: 'Attempt 1',
      class: 'app-tag--purple'
    })
  })

  test('Shows Failed when nothing was recorded within the window', () => {
    expect(
      formatChangeRecord(completedDeployment({ created: minutesAgo(26 * 60) }))
    ).toMatchObject({ text: 'Failed' })
  })

  test('Counts the reply window from the latest request after a Retry', () => {
    expect(
      formatChangeRecord(
        completedDeployment({
          created: minutesAgo(3 * 24 * 60),
          serviceNowChangeRequest: {
            status: 'requested',
            requestedAt: minutesAgo(1)
          }
        })
      )
    ).toEqual({ text: 'Attempt 1', class: 'app-tag--purple' })
  })

  test('Shows Not Requested when the deployment itself failed', () => {
    expect(
      formatChangeRecord(
        completedDeployment({
          status: 'failed',
          lastDeploymentStatus: 'SERVICE_DEPLOYMENT_FAILED'
        })
      )
    ).toEqual({ text: 'Not Requested', class: 'govuk-tag--red' })
  })

  test('Shows no badge for deployments from before change requests went live', () => {
    expect(
      formatChangeRecord(
        completedDeployment({ created: '2024-11-26T12:00:00Z' })
      )
    ).toEqual({ text: '- - -' })
  })
})
