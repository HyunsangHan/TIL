/** Opens external links in a new tab and loads images lazily. */
export function rehypeLinksAndImages() {
  const visit = (node) => {
    if (node.type === 'element') {
      const props = node.properties;
      if (node.tagName === 'a' && /^https?:\/\//.test(String(props.href ?? ''))) {
        props.target = '_blank';
        props.rel = ['noopener', 'noreferrer'];
      }
      if (node.tagName === 'img') props.loading = 'lazy';
    }
    node.children?.forEach(visit);
  };
  return visit;
}
