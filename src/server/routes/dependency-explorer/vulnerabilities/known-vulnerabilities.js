export const knownVulnerabilities = [
  {
    id: 'node-26-json-parse-vuln',
    dependency: { type: 'binary', name: 'node' },
    action:
      'Critical: Node.js 26 has DoS/RCE vulnerability in JSON.parse fixed in 26.15.1',
    source: {
      text: 'Node.js releases',
      href: 'https://nodejs.org/en/blog/vulnerability/december-2026-json-parse-vulnerability'
    },
    query: {
      versionStart: '26.0.0',
      versionEnd: '26.15.0',
      tag: 'latest',
      stage: 'runtime'
    }
  },
  {
    id: 'govuk-prototype-kit-13',
    dependency: { type: 'npm', name: 'govuk-prototype-kit' },
    action:
      'Critical: allows unauthorised file access. Upgrade to 13.20.7 (or a later 13.x), or to 14.0.5 or later, before deploying.',
    source: {
      text: 'Advisory',
      href: 'https://github.com/alphagov/govuk-prototype-kit/security/advisories/GHSA-9vx8-m7qr-2fjm'
    },
    query: { versionEnd: '13.20.6', tag: 'latest', stage: 'runtime' }
  },
  {
    id: 'govuk-prototype-kit-14',
    dependency: { type: 'npm', name: 'govuk-prototype-kit' },
    action:
      'Critical: allows unauthorised file access. Upgrade to 13.20.7 (or a later 13.x), or to 14.0.5 or later, before deploying.',
    source: {
      text: 'Advisory',
      href: 'https://github.com/alphagov/govuk-prototype-kit/security/advisories/GHSA-9vx8-m7qr-2fjm'
    },
    query: {
      versionStart: '14.0.0',
      versionEnd: '14.0.4',
      tag: 'latest',
      stage: 'runtime'
    }
  },
  {
    id: 'node-21-and-earlier',
    dependency: { type: 'binary', name: 'node' },
    action:
      'Node 21 and earlier is end-of-life and no longer gets security fixes. Upgrade to Node 24 or 26 (LTS).',
    source: {
      text: 'Node.js releases',
      href: 'https://nodejs.org/en/about/previous-releases'
    },
    query: { versionEnd: '21.7.3', environment: 'prod' }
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
      versionEnd: '23.11.1',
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
      versionEnd: '25.9.0',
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
