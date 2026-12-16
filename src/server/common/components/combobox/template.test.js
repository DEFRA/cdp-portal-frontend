import { renderTestComponent } from '#test-helpers/component-helpers.js'

const renderAutoComplete = (params = {}) => {
  const $component = renderTestComponent('combobox', {
    params: {
      label: {
        text: 'By'
      },
      hint: {
        text: 'Choose a user'
      },
      id: 'user',
      name: 'user',
      options: [
        {
          text: 'RoboCop',
          value: 'roboCop'
        },
        {
          text: 'Roger Rabbit',
          value: 'roger_rabbit'
        },
        {
          text: 'Barbie',
          value: 'barbie'
        }
      ],
      ...params
    }
  })

  const $comboboxFormGroup = $component(
    '[data-testid="app-autocomplete-group"]'
  ).first()

  const $input = $comboboxFormGroup.find(
    '[data-testid="app-progressive-input"]'
  )

  const $combobox = $comboboxFormGroup.find('[data-testid="app-autocomplete"]')

  return {
    $component,
    $comboboxFormGroup,
    $input,
    $combobox
  }
}

describe('Combobox Component', () => {
  let $component
  let $combobox
  let $comboboxFormGroup
  let $input

  describe('When rendering with default props', () => {
    beforeEach(() => {
      ;({ $comboboxFormGroup, $combobox, $input } = renderAutoComplete())
    })

    test('Should render with expected select input', () => {
      expect($input).toHaveLength(1)
    })

    test('Autocomplete should render', () => {
      expect($combobox).toHaveLength(1)
    })

    test('Should render expected element type', () => {
      expect($input.get(0).tagName).toBe('select')
    })

    test('Should render with expected classes', () => {
      expect($input.attr('class')).toBe('govuk-select app-select js-hidden')
    })

    test('Should render with expected attributes', () => {
      expect($input.attr('id')).toBe('user')
      expect($input.data('testid')).toBe('app-progressive-input')
    })

    test('Should render with expected label', () => {
      const $label = $comboboxFormGroup.find(
        '[data-testid="app-autocomplete-label"]'
      )

      expect($label).toHaveLength(1)
      expect($label.text().trim()).toBe('By')
    })

    test('Should render with expected hint input', () => {
      const $hint = $comboboxFormGroup.find(
        '[data-testid="app-autocomplete-hint"]'
      )

      expect($hint).toHaveLength(1)
      expect($hint.text().trim()).toBe('Choose a user')
    })

    test('Should render with expected options', () => {
      const $options = $input.children('option')

      expect($options).toHaveLength(4)
      expect($options.eq(0).text().trim()).toBe('- - select - -')
      expect($options.eq(1).text().trim()).toBe('RoboCop')
      expect($options.eq(2).text().trim()).toBe('Roger Rabbit')
      expect($options.eq(3).text().trim()).toBe('Barbie')
    })

    test('Autocomplete should render with expected class', () => {
      expect($combobox.hasClass('app-autocomplete--search')).toBe(false)
    })
  })

  describe('When rendering a value', () => {
    beforeEach(() => {
      ;({ $input } = renderAutoComplete({
        value: 'roger_rabbit'
      }))
    })

    test('Should render with expected options selected', () => {
      const $options = $input.children('option')

      expect($options).toHaveLength(4)
      expect($options.eq(0).attr('selected')).toBe(undefined)
      expect($options.eq(1).attr('selected')).toBe(undefined)
      expect($options.eq(2).attr('selected')).toBe('selected')
      expect($options.eq(3).attr('selected')).toBe(undefined)
    })
  })

  describe('When rendering with loader', () => {
    beforeEach(() => {
      ;({ $comboboxFormGroup } = renderAutoComplete({
        loader: {
          name: 'mock-loader'
        }
      }))
    })

    test('Should render with expected loader', () => {
      const $loader = $comboboxFormGroup.find('[data-testid="app-loader"]')

      expect($loader).toHaveLength(1)
      expect($loader.attr('class')).toBe('app-loader')
      expect($loader.data('js')).toBe('mock-loader')
    })
  })

  describe('When rendering with icon', () => {
    beforeEach(() => {
      ;({ $comboboxFormGroup, $combobox } = renderAutoComplete({
        icon: '<svg data-testid="app-icon">Mock icon</svg>'
      }))
    })

    test('Autocomplete should render with expected class', () => {
      expect($combobox.hasClass('app-combobox--with-icon')).toBe(true)
    })

    test('Should render with expected icon', () => {
      const $inputIcon = $comboboxFormGroup.find('[data-testid="app-icon"]')

      expect($inputIcon).toHaveLength(1)
    })
  })

  describe('When rendering with multiselect', () => {
    beforeEach(() => {
      ;({ $input } = renderAutoComplete({
        multiple: true
      }))
    })

    test('Should render with expected multiple select', () => {
      expect($input.attr('multiple')).toBe('multiple')
    })

    test('Should render with expected options', () => {
      const $options = $input.children('option')

      expect($options).toHaveLength(3)
      expect($options.eq(0).text().trim()).toBe('RoboCop')
      expect($options.eq(1).text().trim()).toBe('Roger Rabbit')
      expect($options.eq(2).text().trim()).toBe('Barbie')
    })
  })

  describe('When rendering multiselect with a value', () => {
    beforeEach(() => {
      ;({ $input, $component } = renderAutoComplete({
        multiple: true,
        value: ['roger_rabbit', 'barbie']
      }))
    })

    test('Should render with expected options selected', () => {
      const $options = $input.children('option')

      expect($options).toHaveLength(3)
      expect($options.eq(0).attr('selected')).toBe(undefined)
      expect($options.eq(1).attr('selected')).toBe('selected')
      expect($options.eq(2).attr('selected')).toBe('selected')
    })

    test('Should render with lozenge', () => {
      expect($component('.app-combobox__lozenge').text().trim()).toBe(
        '2 selected'
      )
    })
  })
})
