import Blankie from 'blankie'

import { config } from '#config/config.js'
import { orderedEnvironments } from '@defra/cdp-validation-kit'

const terminalProxyUrl = config.get('terminalProxyUrl')
const terminalProxyDomains = [
  ...new Set(
    orderedEnvironments.map((environment) =>
      terminalProxyUrl.replace('{environment}', environment)
    )
  )
]

const grafanaUrl = config.get('grafanaUrl')
const grafanaDomains = [
  ...new Set(
    orderedEnvironments.map((environment) =>
      grafanaUrl.replace('{environment}', environment)
    )
  )
]

const testReportsUrl = config.get('testReportsUrl')

const isProduction = config.get('isProduction')
const isTest = process.env.ENVIRONMENT === 'test'

export const defaultOptions = {
  defaultSrc: ['self'],
  fontSrc: ['self'],
  connectSrc: ['self', 'ws:'],
  scriptSrc: ['self'],
  styleSrc: ['self', 'unsafe-inline'], // unsafe-inline needed for mermaid.js
  imgSrc: ['self'],
  frameSrc: [
    'self',
    ...terminalProxyDomains,
    ...grafanaDomains,
    testReportsUrl
  ],
  ...(isProduction ? {} : { workerSrc: ['self', 'blob:'] }), // Vite worker
  generateNonces: isTest ? false : 'script' // Skip nonces for test snapshots
}

/**
 * @satisfies {import('@hapi/hapi').Plugin}
 */
export const contentSecurityPolicy = {
  plugin: Blankie,
  options: defaultOptions
}
