function servicesInfoToDataList(servicesCount) {
  return [
    {
      heading: {
        text: 'Count'
      },
      entity: {
        kind: 'text',
        value: servicesCount
      }
    }
  ]
}

export { servicesInfoToDataList }
