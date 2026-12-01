import { noValue } from '#server/common/constants/no-value.js'

export function featureToEntityRow(feature) {
  const actionClasses = ['app-button--small']

  if (feature.active) {
    actionClasses.push('app-button--destructive')
  }

  return {
    cells: [
      {
        headers: 'feature',
        entity: { kind: 'text', value: feature.name }
      },
      {
        headers: 'url',
        // Flags (e.g. servicenow-down) have no URL: they don't disable a page
        entity: feature.url
          ? { kind: 'link', value: feature.url, url: feature.url }
          : { kind: 'text', value: noValue }
      },
      {
        headers: 'status',
        entity: {
          kind: 'tag',
          value: feature.active ? 'Active' : 'Inactive',
          classes: feature.active ? 'govuk-tag--green' : 'govuk-tag--grey'
        }
      },
      {
        headers: 'actions',
        entity: {
          kind: 'button',
          value: feature.active ? 'Deactivate' : 'Activate',
          url: `/admin/features/${feature.id}/toggle/${!feature.active}`,
          classes: actionClasses.join(' ')
        }
      }
    ]
  }
}
