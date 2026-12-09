import { knownVulnerabilities } from './known-vulnerabilities.js'

export const options = {
  id: 'dependency-explorer/vulnerabilities'
}

export default function (request) {
  const vulnerabilities = knownVulnerabilities.map(
    ({ id, dependency, action, source, query }) => ({
      dependency,
      action,
      source,
      search: Object.entries(query).map(([key, value]) => `${key}: ${value}`),
      explorerUrl: request.routeLookup('dependency-explorer', {
        params: {
          dependencyName: encodeURIComponent(
            `${dependency.type}:${dependency.name}`
          )
        },
        query: { ...query, vulnerability: id }
      })
    })
  )

  return {
    pageTitle: 'Known vulnerabilities',
    vulnerabilities,
    breadcrumbs: [
      {
        text: 'Dependency Explorer',
        href: request.routeLookup('dependency-explorer')
      },
      {
        text: 'Known vulnerabilities'
      }
    ]
  }
}
