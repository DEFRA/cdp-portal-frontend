export const knownVulnerabilities = [
  {
    id: 'govuk-prototype-kit-13-18-0',
    dependency: { type: 'npm', name: 'govuk-prototype-kit' },
    action: 'Upgrade to 13.18.1 or later.',
    source: {
      text: 'Advisories',
      href: 'https://github.com/alphagov/govuk-prototype-kit/security/advisories'
    },
    query: { versionEnd: '13.18.0', tag: 'latest' }
  },
  {
    id: 'debug-4-4-2',
    dependency: { type: 'npm', name: 'debug' },
    action:
      'Compromised release (supply chain attack). Any build that installed it may have leaked secrets. Pin to 4.4.1 and rebuild.',
    source: {
      text: 'Versions',
      href: 'https://www.npmjs.com/package/debug?activeTab=versions'
    },
    query: { versionStart: '4.4.2', versionEnd: '4.4.2' }
  },
  {
    id: 'node-out-of-lts',
    dependency: { type: 'binary', name: 'node' },
    action: 'Out of LTS. Move to Node 24 (active LTS).',
    source: {
      text: 'Node.js releases',
      href: 'https://nodejs.org/en/about/previous-releases'
    },
    query: { versionBelow: '22.0.0', environment: 'prod' }
  }
]

export function findKnownVulnerability(id) {
  return knownVulnerabilities.find((vulnerability) => vulnerability.id === id)
}
