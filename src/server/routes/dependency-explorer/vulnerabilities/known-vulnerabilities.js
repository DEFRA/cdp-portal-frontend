export const knownVulnerabilities = [
  {
    id: 'govuk-prototype-kit-13',
    dependency: { type: 'npm', name: 'govuk-prototype-kit' },
    action:
      'Critical: allows unauthorised file access. Upgrade to 13.20.7 or later before deploying.',
    source: {
      text: 'Releases',
      href: 'https://github.com/alphagov/govuk-prototype-kit/releases'
    },
    query: { versionBelow: '13.20.7', tag: 'latest' }
  },
  {
    id: 'govuk-prototype-kit-14',
    dependency: { type: 'npm', name: 'govuk-prototype-kit' },
    action:
      'Critical: allows unauthorised file access. Upgrade to 14.0.5 or later before deploying.',
    source: {
      text: 'Releases',
      href: 'https://github.com/alphagov/govuk-prototype-kit/releases'
    },
    query: { versionStart: '14.0.0', versionBelow: '14.0.5', tag: 'latest' }
  },
  {
    id: 'node-below-22',
    dependency: { type: 'binary', name: 'node' },
    action:
      'Node 21 and earlier is end-of-life and no longer gets security fixes. Upgrade to Node 24 or 26 (LTS).',
    source: {
      text: 'Node.js releases',
      href: 'https://nodejs.org/en/about/previous-releases'
    },
    query: { versionBelow: '22.0.0', environment: 'prod' }
  },
  {
    id: 'node-23',
    dependency: { type: 'binary', name: 'node' },
    action:
      'Node 23 is end-of-life and no longer gets security fixes. Upgrade to Node 24 or 26 (LTS).',
    source: {
      text: 'Node.js releases',
      href: 'https://nodejs.org/en/about/previous-releases'
    },
    query: {
      versionStart: '23.0.0',
      versionBelow: '24.0.0',
      environment: 'prod'
    }
  },
  {
    id: 'node-25',
    dependency: { type: 'binary', name: 'node' },
    action:
      'Node 25 is end-of-life and no longer gets security fixes. Upgrade to Node 24 or 26 (LTS).',
    source: {
      text: 'Node.js releases',
      href: 'https://nodejs.org/en/about/previous-releases'
    },
    query: {
      versionStart: '25.0.0',
      versionBelow: '26.0.0',
      environment: 'prod'
    }
  },
  {
    id: 'axios-1-14-1',
    dependency: { type: 'npm', name: 'axios' },
    action:
      'Compromised release (supply chain attack) that installs a remote access trojan. Treat any build that installed it as compromised: rotate secrets it could reach, remove it and rebuild.',
    source: {
      text: 'StepSecurity',
      href: 'https://www.stepsecurity.io/blog/axios-compromised-on-npm-malicious-versions-drop-remote-access-trojan'
    },
    query: { versionStart: '1.14.1', versionEnd: '1.14.1' }
  },
  {
    id: 'axios-0-30-4',
    dependency: { type: 'npm', name: 'axios' },
    action:
      'Compromised release (supply chain attack) that installs a remote access trojan. Treat any build that installed it as compromised: rotate secrets it could reach, remove it and rebuild.',
    source: {
      text: 'StepSecurity',
      href: 'https://www.stepsecurity.io/blog/axios-compromised-on-npm-malicious-versions-drop-remote-access-trojan'
    },
    query: { versionStart: '0.30.4', versionEnd: '0.30.4' }
  }
]

export function findKnownVulnerability(id, dependency) {
  return knownVulnerabilities.find(
    (vulnerability) =>
      vulnerability.id === id &&
      vulnerability.dependency.type === dependency.type &&
      vulnerability.dependency.name === dependency.name
  )
}
