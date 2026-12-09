import { dependencyExplorerUrl } from '../dependency-explorer-url.js'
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
      explorerUrl: dependencyExplorerUrl(
        request,
        `${dependency.type}:${dependency.name}`,
        { ...query, vulnerability: id }
      )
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
