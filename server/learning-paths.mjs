// Return only public option labels to preference forms.
export function pathChoices(catalog) {
  return catalog.learningPaths.map(({slug,title,en})=>({slug,title,en}));
}
