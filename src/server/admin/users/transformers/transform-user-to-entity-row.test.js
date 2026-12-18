import { cdpUserFixture } from '../../../../__fixtures__/admin/cdp-user.js'
import { transformUserToEntityRow } from './transform-user-to-entity-row.js'

describe('#transformUserToEntityRow', () => {
  test('Should provide expected user entity row transformation', () => {
    expect(transformUserToEntityRow(cdpUserFixture)).toEqual({
      cells: [
        {
          entity: {
            kind: 'html',
            value:
              '<a class="app-link"\n' +
              '             href="/admin/users/1398fa86-98a2-4ee8-84bb-2468cc71d0ec"\n' +
              '             \n' +
              '             data-testid="app-entity-link" >B. A. Baracus</a>'
          },
          headers: 'name'
        },
        {
          entity: {
            kind: 'link',
            url: 'mailto:B.A.Baracus@defradev.onmicrosoft.com',
            value: 'B.A.Baracus@defradev.onmicrosoft.com'
          },
          headers: 'email'
        },
        {
          entity: {
            kind: 'html',
            value:
              '<a class="app-link"\n' +
              '             href="https://github.com/orgs/DEFRA/people/BABaracus"\n' +
              '             target="_blank" rel="noopener noreferrer"\n' +
              '             data-testid="app-link" >@BABaracus</a>'
          },
          headers: 'github-user'
        },
        {
          entity: {
            kind: 'date',
            formatString: 'EEEE do MMMM yyyy, HH:mm:ss',
            value: '2024-11-15T10:00:00.000Z'
          },
          headers: 'last-active'
        },
        {
          entity: {
            kind: 'date',
            formatString: 'EEEE do MMMM yyyy, HH:mm:ss',
            value: '2023-08-24T15:31:52.259Z'
          },
          headers: 'last-updated'
        },
        {
          entity: {
            kind: 'date',
            formatString: 'EEEE do MMMM yyyy, HH:mm:ss',
            value: '2023-08-23T16:17:57.883Z'
          },
          headers: 'created'
        }
      ]
    })
  })
})
