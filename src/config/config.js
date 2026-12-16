import { cwd } from 'node:process'

import convict from 'convict'

const eightHours = 1000 * 60 * 60 * 8
const oneDay = 1000 * 60 * 60 * 24
const oneYear = 52 * 7 * 24 * 60 * 60 * 1000

const isProduction = process.env.NODE_ENV === 'production'
const isTest = process.env.NODE_ENV === 'test'

const config = convict({
  service: {
    name: {
      doc: 'Applications Service Name',
      format: String,
      default: 'Core Delivery Platform - Portal'
    },
    version: {
      doc: 'The service version, this variable is injected into your docker container in CDP environments',
      format: String,
      nullable: true,
      default: null,
      env: 'SERVICE_VERSION'
    },
    environment: {
      doc: 'The environment the app is running in',
      format: String,
      nullable: true,
      default: null,
      env: 'ENVIRONMENT'
    }
  },
  port: {
    doc: 'The port to bind.',
    format: 'port',
    default: 3000,
    env: 'PORT'
  },
  staticCacheTimeout: {
    doc: 'Static cache timeout in milliseconds',
    format: Number,
    default: oneYear,
    env: 'STATIC_CACHE_TIMEOUT'
  },
  root: {
    doc: 'Project root',
    format: String,
    default: cwd()
  },
  appBaseUrl: {
    doc: 'Application base URL',
    format: String,
    default: 'http://localhost:3000',
    env: 'APP_BASE_URL'
  },
  assetPath: {
    doc: 'Asset path',
    format: String,
    default: '/public',
    env: 'ASSET_PATH'
  },
  aws: {
    region: {
      doc: 'AWS region',
      format: String,
      default: 'eu-west-2',
      env: 'AWS_REGION'
    },
    s3: {
      endpoint: {
        doc: 'AWS S3 endpoint',
        format: String,
        default: 'http://localhost:4566',
        env: 'S3_ENDPOINT'
      },
      forcePathStyle: {
        doc: 'AWS S3 forcePathStyle option',
        format: Boolean,
        default: !isProduction,
        env: 'S3_FORCE_PATH_STYLE'
      }
    },
    dynamoDb: {
      endpoint: {
        doc: 'AWS DynamoDB endpoint',
        format: String,
        default: 'http://localhost:4566',
        env: 'DYNAMODB_ENDPOINT'
      }
    }
  },
  portalBackendUrl: {
    doc: 'Portal backend for deployments and deployables root API url',
    format: String,
    default: 'http://localhost:5094',
    env: 'PORTAL_BACKEND_URL'
  },
  selfServiceOpsUrl: {
    doc: 'Self Service Ops root API url',
    format: String,
    default: 'http://localhost:3009',
    env: 'SELF_SERVICE_OPS_URL'
  },
  userServiceBackendUrl: {
    doc: 'User Service Backend API url',
    format: String,
    default: 'http://localhost:3001',
    env: 'USER_SERVICE_BACKEND_URL'
  },
  sbomExplorerBackendUrl: {
    doc: 'SBOM Explorer Backend API url',
    format: String,
    default: 'http://localhost:3003',
    env: 'SBOM_EXPLORER_BACKEND_URL'
  },
  terminalProxyUrl: {
    doc: 'Terminal Proxy Url',
    format: String,
    default: isProduction
      ? 'https://webshell.{environment}.cdp-int.defra.cloud'
      : 'http://localhost:8000',
    env: 'TERMINAL_PROXY_URL'
  },
  testReportsUrl: {
    doc: 'cdp-test-reports base url, serves test suite reports in the report page iframe. Must share the parent domain of the portal so the report auth cookie reaches it (locally: the portal host on another port)',
    format: String,
    default: isProduction
      ? 'https://cdp-test-reports.management.cdp-int.defra.cloud'
      : 'http://cdp.127.0.0.1.sslip.io:3002',
    env: 'TEST_REPORTS_URL'
  },
  testReportsAuthCookie: {
    secret: {
      doc: 'Secret for signing the test report auth cookie. Reuses the session cookie password, like shellAuthCookie. cdp-test-reports must be given the same value (TEST_REPORTS_AUTH_COOKIE_SECRET)',
      format: '*',
      default: 'beepBoopBeepDevelopmentOnlyBeepBoop',
      sensitive: true,
      env: 'SESSION_COOKIE_PASSWORD' // reuse the session cookie password
    },
    domain: {
      doc: 'Cookie domain shared by the portal and cdp-test-reports, e.g. .cdp-int.defra.cloud. Must be set in deployed environments. Unset gives a host-only cookie, which is fine locally when both use the portal host',
      format: String,
      nullable: true,
      default: null,
      env: 'TEST_REPORTS_AUTH_COOKIE_DOMAIN'
    },
    isSecure: {
      doc: 'Test report auth cookie isSecure flag',
      format: Boolean,
      default: isProduction,
      env: 'TEST_REPORTS_AUTH_COOKIE_IS_SECURE'
    },
    ttl: {
      doc: 'Test report auth cookie TTL in milliseconds',
      format: 'nat',
      default: 60 * 60 * 1000,
      env: 'TEST_REPORTS_AUTH_COOKIE_TTL'
    }
  },
  shellAuthCookie: {
    secret: {
      doc: 'Secret for signing the shell auth cookie. Reuses the session cookie password. webshell-proxy must be given the same value (USER_AUTH_SECRET, or cookie_secret in the cdp/platform/webshell-proxy secret)',
      format: '*',
      default: 'beepBoopBeepDevelopmentOnlyBeepBoop',
      sensitive: true,
      env: 'SESSION_COOKIE_PASSWORD' // reuse the session cookie password
    },
    domain: {
      doc: 'Cookie domain shared by the portal and webshell-proxy, e.g. .cdp-int.defra.cloud. Must be set in deployed environments, otherwise the browser will not send the cookie to webshell-proxy. Unset gives a host-only cookie, which is fine locally. To test locally use the portal host, e.g. cdp.127.0.0.1.sslip.io',
      format: String,
      nullable: true,
      default: null,
      env: 'SHELL_AUTH_COOKIE_DOMAIN'
    },
    isSecure: {
      doc: 'Shell auth cookie isSecure flag',
      format: Boolean,
      default: isProduction,
      env: 'SHELL_AUTH_COOKIE_IS_SECURE'
    },
    ttl: {
      doc: 'Shell auth cookie TTL in milliseconds. Defaults to the longest terminal max lifetime (8h, non-prod) in cdp-self-service-ops tool-config.js. The portal is a single deployment serving every environment, so this cannot differ per environment. The cookie may outlive a shorter prod shell (2h), which is harmless as the shell is gone by then',
      format: 'nat',
      default: eightHours,
      env: 'SHELL_AUTH_COOKIE_TTL'
    }
  },
  grafanaUrl: {
    doc: 'Grafana base url',
    format: String,
    default: 'https://metrics.{environment}.cdp-int.defra.cloud'
  },
  githubOrg: {
    doc: 'The GitHub Organisation',
    format: String,
    default: 'DEFRA'
  },
  templateGeneration: {
    watch: {
      doc: 'Reload templates when they are changed.',
      format: Boolean,
      default: !isProduction
    },
    doCache: {
      doc: 'Cache the templates',
      format: Boolean,
      default: isProduction
    }
  },
  session: {
    cache: {
      engine: {
        doc: 'backend cache is written to',
        format: ['dynamodb', 'redis', 'memory'],
        default: 'redis',
        env: 'SESSION_CACHE_ENGINE'
      },
      name: {
        doc: 'server side session cache name',
        format: String,
        default: 'session',
        env: 'SESSION_CACHE_NAME'
      },
      ttl: {
        doc: 'server side session cache ttl',
        format: Number,
        default: oneDay,
        env: 'SESSION_CACHE_TTL'
      },
      segment: {
        doc: 'Isolate cached items within the cache partition',
        format: String,
        default: 'session',
        env: 'SERVER_CACHE_SEGMENT'
      }
    },
    cookie: {
      ttl: {
        doc: 'Session cookie ttl',
        format: Number,
        default: eightHours,
        env: 'SESSION_COOKIE_TTL'
      },
      password: {
        doc: 'Session cookie password',
        format: '*',
        default: 'beepBoopBeepDevelopmentOnlyBeepBoop',
        sensitive: true,
        env: 'SESSION_COOKIE_PASSWORD'
      },
      isSecure: {
        doc: 'Session cookie isSecure flag',
        format: Boolean,
        default: isProduction,
        env: 'SESSION_COOKIE_IS_SECURE'
      },
      isSameSite: {
        doc: 'oidc cookie sameSite',
        format: ['Strict', 'Lax', 'None'],
        default: isProduction ? 'None' : 'Lax',
        env: 'SESSION_COOKIE_SAME_SITE'
      }
    }
  },
  dynamoDb: {
    tableName: {
      doc: 'AWS DynamoDB table name',
      format: String,
      default: 'cdp-portal-frontend-session',
      env: 'AWS_DYNAMODB_TABLE_NAME'
    }
  },
  redis: {
    host: {
      doc: 'Redis cache host',
      format: String,
      default: '127.0.0.1',
      env: 'REDIS_HOST'
    },
    username: {
      doc: 'Redis cache username',
      format: String,
      default: '',
      env: 'REDIS_USERNAME'
    },
    password: {
      doc: 'Redis cache password',
      format: '*',
      default: '',
      sensitive: true,
      env: 'REDIS_PASSWORD'
    },
    keyPrefix: {
      doc: 'Redis cache key prefix name used to isolate the cached results across multiple clients',
      format: String,
      default: 'cdp-portal-frontend:',
      env: 'REDIS_KEY_PREFIX'
    },
    useSingleInstanceCache: {
      doc: 'Enable the use of a single instance Redis Cache',
      format: Boolean,
      default: !isProduction,
      env: 'USE_SINGLE_INSTANCE_CACHE'
    }
  },
  isProduction: {
    doc: 'If this application running in the production environment',
    format: Boolean,
    default: isProduction
  },
  isTest: {
    doc: 'If this application running in the test environment',
    format: Boolean,
    default: isTest
  },
  log: {
    enabled: {
      doc: 'Is logging enabled',
      format: Boolean,
      default: !isTest,
      env: 'LOG_ENABLED'
    },
    level: {
      doc: 'Logging level',
      format: ['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'],
      default: isProduction ? 'info' : 'debug',
      env: 'LOG_LEVEL'
    },
    format: {
      doc: 'Format to output logs in.',
      format: ['ecs', 'pino-pretty'],
      default: isProduction ? 'ecs' : 'pino-pretty',
      env: 'LOG_FORMAT'
    },
    redact: {
      doc: 'Log paths to redact',
      format: Array,
      default: [
        'req.headers.authorization',
        'req.headers.cookie',
        'res.headers'
      ],
      env: 'LOG_REDACT'
    }
  },
  tracing: {
    header: {
      doc: 'Which header to track',
      format: String,
      default: 'x-cdp-request-id',
      env: 'TRACING_HEADER'
    }
  },
  auth: {
    federatedCredentials: {
      identityPoolId: {
        doc: 'Azure Federated Credential Pool ID',
        format: String,
        env: 'AZURE_IDENTITY_POOL_ID',
        nullable: true,
        default: null
      },
      enableMocking: {
        doc: 'Turns on OIDC mock support',
        format: Boolean,
        default: !isProduction,
        env: 'AZURE_CREDENTIALS_ENABLE_MOCKING'
      }
    },
    oidc: {
      clientId: {
        doc: 'OIDC client ID',
        format: String,
        env: 'AZURE_CLIENT_ID',
        default: '26372ac9-d8f0-4da9-a17e-938eb3161d8e'
      },
      discoveryUri: {
        doc: 'URL for OIDC discovery document. Defaults to the stub',
        format: String,
        env: 'OIDC_WELL_KNOWN_CONFIGURATION_URL',
        default: `http://cdp.127.0.0.1.sslip.io:3939/6f504113-6b64-43f2-ade9-242e05780007/v2.0/.well-known/openid-configuration`
      },
      useHttp: {
        doc: 'Boolean flag to allow insecure HTTP requests for discovery',
        format: Boolean,
        env: 'AZURE_CREDENTIALS_ENABLE_MOCKING',
        default: !isProduction
      },
      loginCallbackUri: {
        doc: 'Redirect URI after OIDC login',
        format: String,
        env: 'OIDC_LOGIN_CALLBACK_URI',
        default: '/auth/callback'
      },
      externalBaseUrl: {
        doc: 'Base URL used to construct absolute callback URLs',
        format: String,
        env: 'APP_BASE_URL',
        default: 'http://localhost:3000'
      },
      responseMode: {
        doc: 'OIDC response mode controlling how the auth response is returned to the redirect URI',
        format: ['query', 'form_post', 'fragment'],
        env: 'OIDC_RESPONSE_MODE',
        default: isProduction ? 'form_post' : 'query'
      }
    },
    cookieOptions: {
      password: {
        doc: 'oidc cookie password',
        format: '*',
        default: 'beepBoopBeepDevelopmentOnlyBeepBoop',
        sensitive: true,
        env: 'SESSION_COOKIE_PASSWORD' // reuse the session cookie password
      },
      isSecure: {
        doc: 'Session cookie isSecure flag',
        format: Boolean,
        default: isProduction,
        env: 'OIDC_COOKIE_IS_SECURE'
      },
      isSameSite: {
        doc: 'oidc cookie sameSite',
        format: ['Strict', 'Lax', 'None'],
        default: isProduction ? 'None' : 'Lax',
        env: 'OIDC_SAME_SITE'
      }
    }
  },
  supportChannel: {
    doc: 'Support channel url',
    format: String,
    env: 'SUPPORT_CHANNEL_URL',
    default: 'https://defra-digital-team.slack.com/archives/C05UJ3SE5C6'
  },
  platformCPUResource: {
    doc: 'The amount of CPU platform sidecars use in a deployment',
    format: Number,
    env: 'PLATFORM_PROCESS_CPU_RESOURCE',
    default: 70
  },
  platformMemoryResource: {
    doc: 'The amount of memory platform sidecars use in a deployment in MegaBytes',
    format: Number,
    env: 'PLATFORM_PROCESS_MEMORY_RESOURCE',
    default: 100
  },
  dockerHubUrl: {
    doc: 'Defra docker hub url',
    format: String,
    env: 'DOCKER_HUB_URL',
    default: 'https://hub.docker.com/r/defradigital'
  },
  httpProxy: {
    doc: 'HTTP Proxy',
    format: String,
    nullable: true,
    default: null,
    env: 'HTTP_PROXY'
  },
  audit: {
    enabled: {
      doc: 'Enable sending audit events to the CDP auditing stack',
      format: Boolean,
      default: false,
      env: 'CDP_AUDIT_ENABLED'
    }
  },
  platformGlobalSecretKeys: {
    doc: 'Global Platform level secret keys. These keys are not to be overridden',
    format: Array,
    default:
      'SQUID_USERNAME,SQUID_PASSWORD,REDIS_USERNAME,REDIS_PASSWORD,REDIS_KEY_PREFIX,CDP_HTTP_PROXY,CDP_HTTPS_PROXY,HTTP_PROXY,HTTPS_PROXY',
    env: 'PLATFORM_GLOBAL_SECRET_KEYS'
  },
  enableSecureContext: {
    doc: 'Enable Secure Context',
    format: Boolean,
    default: isProduction,
    env: 'ENABLE_SECURE_CONTEXT'
  },
  documentation: {
    bucket: {
      doc: 'S3 bucket holding cdp-documentation docs',
      format: String,
      default: 'cdp-documentation',
      env: 'CDP_DOCUMENTATION_BUCKET'
    }
  },
  monitoring: {
    interval: {
      doc: 'How frequently to query event loop metrics in milliseconds. 0 means disabled',
      format: Number,
      default: 0,
      env: 'MONITORING_INTERVAL'
    }
  },
  slackChannels: {
    url: {
      doc: 'URL for the Slack channels API',
      format: String,
      default: 'http://localhost:3939/infra-dev/slack/channels',
      env: 'SLACK_CHANNELS_URL'
    },
    cache: {
      expiresIn: {
        doc: 'How long Slack channels remain cached in milliseconds',
        format: Number,
        default: 24 * 60 * 60 * 1000,
        env: 'SLACK_CHANNELS_CACHE_EXPIRES_IN'
      },
      staleIn: {
        doc: 'How long before cached Slack channels are considered stale in milliseconds',
        format: Number,
        default: 2 * 60 * 1000,
        env: 'SLACK_CHANNELS_CACHE_STALE_IN'
      }
    }
  },
  imports: {
    showAllEnvs: {
      doc: 'Show all envs in Imports i.e. for Management',
      format: Boolean,
      default: false,
      env: 'IMPORTS_SHOW_ALL_ENVS'
    }
  }
})

config.validate({ allowed: 'strict' })

export { config }
