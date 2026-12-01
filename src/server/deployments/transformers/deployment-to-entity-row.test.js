import { decorateRollouts } from './decorate-rollouts.js'
import { deploymentToEntityRow } from './deployment-to-entity-row.js'
import { deploymentsWithMigrationsFixture } from '../../../__fixtures__/deployments/deployments-with-migrations.js'
import { entityServicesFixture } from '../../../__fixtures__/services/entities.js'
import { renderIcon } from '#server/common/helpers/nunjucks/render-component.js'

describe('#deploymentToEntityRow', () => {
  const adminGroupId = 'team:aabe63e7-87ef-4beb-a596-c810631fc474'
  const userScopes = [adminGroupId]
  const deploymentsDecorator = decorateRollouts({
    deployableServices: entityServicesFixture,
    userScopes
  })
  const deploymentsWithTeams = deploymentsDecorator(
    deploymentsWithMigrationsFixture.data
  )

  test('Should provide expected table rows', () => {
    expect(
      deploymentsWithTeams.map(deploymentToEntityRow).map((row) => ({
        ...row,
        versionRow: row.versionRow && {
          ...row.versionRow,
          html: row.versionRow.html.replace(/\s+/g, ' ').trim()
        }
      }))
    ).toEqual([
      {
        by: 'Mumm-ra',
        versionRow: {
          html: `
          <div style="display: flex; align-items: center; justify-content: flex-start;">
            ${renderIcon('instance-success-icon', {
              description: 'Instance running',
              classes: 'app-icon--small govuk-!-margin-right-1'
            })}
            <a class="app-link" href="/deployments/dev/3c439dc3-014f-47ef-9433-57ef0a10d8aa" target="_blank" rel="noopener noreferrer" data-testid="app-link" >0.356.0</a>
          </div>
        `
            .replace(/\s+/g, ' ')
            .trim()
        },
        hasChangeRecord: false,
        changeRecordClass: undefined,
        changeRecordRetryable: false,
        changeRecordText: '- - -',
        deploymentId: '3c439dc3-014f-47ef-9433-57ef0a10d8aa',
        environment: 'dev',
        isOwner: true,
        kind: 'deployment',
        kindClass: 'govuk-tag--blue',
        kindText: 'Deployment',
        service: 'cdp-example-node-postgres-be',
        started: '2025-04-30T14:48:34.001Z',
        statusClass: 'govuk-tag--green',
        statusText: 'Running',
        teams: [
          {
            name: 'Platform',
            teamId: 'aabe63e7-87ef-4beb-a596-c810631fc474'
          }
        ],
        version: '0.356.0'
      },
      {
        by: 'B. A. Baracus',
        versionRow: {
          html: expect.any(String)
        },
        hasChangeRecord: false,
        changeRecordClass: undefined,
        changeRecordRetryable: false,
        changeRecordText: '- - -',
        deploymentId: undefined,
        environment: 'test',
        isOwner: true,
        kind: 'deployment',
        kindClass: 'govuk-tag--blue',
        kindText: 'Deployment',
        service: 'cdp-example-node-postgres-be',
        started: '2025-04-30T09:21:54.816Z',
        statusClass: 'govuk-tag--grey',
        statusText: 'Succeeded',
        teams: [
          {
            name: 'Platform',
            teamId: 'aabe63e7-87ef-4beb-a596-c810631fc474'
          }
        ],
        version: '0.8.0'
      },
      {
        by: 'The Terminator',
        versionRow: {
          html: expect.any(String)
        },
        hasChangeRecord: false,
        changeRecordClass: undefined,
        changeRecordRetryable: false,
        changeRecordText: '- - -',
        deploymentId: 'a7278885-b997-460f-8d4b-c78dec20ccea',
        environment: 'management',
        isOwner: true,
        kind: 'deployment',
        kindClass: 'govuk-tag--blue',
        kindText: 'Deployment',
        service: 'cdp-portal-frontend',
        started: '2024-08-28T10:39:55.31Z',
        statusClass: 'govuk-tag--green',
        statusText: 'Running',
        teams: [
          {
            name: 'Platform',
            teamId: 'aabe63e7-87ef-4beb-a596-c810631fc474'
          }
        ],
        version: '0.356.0'
      },
      {
        by: 'Mumm-ra',
        versionRow: {
          html: expect.any(String)
        },
        hasChangeRecord: false,
        changeRecordClass: undefined,
        changeRecordRetryable: false,
        changeRecordText: '- - -',
        deploymentId: '79d0c642-6758-40c3-af35-ba22697d33cf',
        environment: 'dev',
        isOwner: false,
        kind: 'deployment',
        kindClass: 'govuk-tag--blue',
        kindText: 'Deployment',
        service: 'forms-designer',
        started: '2024-04-19T16:08:23.536Z',
        statusClass: 'govuk-tag--light-blue',
        statusText: 'Stopped',
        teams: [
          {
            name: 'Forms',
            teamId: '0be2f4a1-3e1c-4675-a8ec-3af6d453b7ca'
          }
        ],
        version: '0.73.0'
      },
      {
        by: 'B. A. Baracus',
        versionRow: {
          html: expect.any(String)
        },
        hasChangeRecord: false,
        changeRecordClass: undefined,
        changeRecordRetryable: false,
        changeRecordText: '- - -',
        deploymentId: 'd209be38-adc7-4a53-a1d4-3d6b2b33d4a7',
        environment: 'management',
        isOwner: true,
        kind: 'deployment',
        kindClass: 'govuk-tag--blue',
        kindText: 'Deployment',
        service: 'cdp-user-service-backend',
        started: '2024-04-10T13:12:38.878Z',
        statusClass: 'govuk-tag--light-blue',
        statusText: 'Stopped',
        teams: [
          {
            name: 'Platform',
            teamId: 'aabe63e7-87ef-4beb-a596-c810631fc474'
          }
        ],
        version: '0.83.0'
      }
    ])
  })

  test('Shows the change record the backend worked out', () => {
    expect(
      deploymentToEntityRow({
        ...deploymentsWithTeams[0],
        changeRecord: { state: 'failed', retryable: true }
      })
    ).toMatchObject({
      hasChangeRecord: true,
      changeRecordText: 'Failed',
      changeRecordClass: 'govuk-tag--orange',
      changeRecordRetryable: true
    })
  })
})
