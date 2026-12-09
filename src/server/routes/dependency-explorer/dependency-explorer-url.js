export function dependencyExplorerUrl(request, dependencyName, query) {
  return request.routeLookup('dependency-explorer', {
    params: dependencyName
      ? { dependencyName: encodeURIComponent(dependencyName) }
      : {},
    query
  })
}
