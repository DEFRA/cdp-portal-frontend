/**
 * @type {{requested: string, pending: string, running: string, stopped: string, stopping: string, failed: string, undeployed: string}}
 */
export const deploymentStatus = {
  requested: 'requested',
  pending: 'pending',
  running: 'running',
  stopped: 'stopped',
  stopping: 'stopping',
  failed: 'failed',
  undeployed: 'undeployed'
}

/**
 * @type {{requested: string, pending: string, created: string, failed: string}}
 */
export const changeRequestStatus = {
  requested: 'requested',
  pending: 'pending',
  created: 'created',
  failed: 'failed'
}
