import { config } from '#config/config.js'
import { dateFormatString } from '../../../common/constants/date.js'
import { buildLink } from '../../../common/helpers/view/build-link.js'

function accountStatusWarning(message) {
  return ` <span class="app-tool-tip" data-text="${message}" aria-label="${message}">❌</span>`
}

function transformUserToEntityRow(user) {
  const githubOrg = config.get('githubOrg')
  const displayName =
    user.disabled && user.name ? `${user.name} (Disabled)` : user.name
  const userLinkClasses = user.disabled ? 'app-text--muted' : null

  const entraWarning =
    user.externalAccounts?.entra?.exists === false
      ? accountStatusWarning('No longer in Entra')
      : ''

  const githubWarning =
    user.github && user.externalAccounts?.github?.orgMember === false
      ? accountStatusWarning('Not in DEFRA organisation')
      : ''

  return {
    cells: [
      {
        headers: 'name',
        entity: {
          kind: 'html',
          value: user.name
            ? `${buildLink({
                href: `/admin/users/${user.userId}`,
                text: displayName,
                classes: userLinkClasses,
                newTab: false,
                dataTestId: 'app-entity-link'
              })}${entraWarning}`
            : null
        }
      },
      {
        headers: 'email',
        entity: {
          kind: 'link',
          value: user.email,
          url: `mailto:${user.email}`
        }
      },
      {
        headers: 'github-user',
        entity: {
          kind: 'html',
          value: user.github
            ? `${buildLink({
                href: `https://github.com/orgs/${githubOrg}/people/${user.github}`,
                text: `@${user.github}`,
                newTab: true
              })}${githubWarning}`
            : null
        }
      },
      {
        headers: 'last-active',
        entity: {
          kind: 'date',
          value: user.lastActive,
          formatString: dateFormatString
        }
      },
      {
        headers: 'last-updated',
        entity: {
          kind: 'date',
          value: user.updatedAt,
          formatString: dateFormatString
        }
      },
      {
        headers: 'created',
        entity: {
          kind: 'date',
          value: user.createdAt,
          formatString: dateFormatString
        }
      }
    ]
  }
}

export { transformUserToEntityRow }
