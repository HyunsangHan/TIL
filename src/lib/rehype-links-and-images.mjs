import sharp from 'sharp';

/**
 * Opens external links in a new tab. Loads images lazily and gives the ones in
 * public/ their size, so the text does not jump when they appear.
 */
export function rehypeLinksAndImages() {
  const visit = async (node) => {
    if (node.type === 'element') {
      const props = node.properties;
      if (node.tagName === 'a' && /^https?:\/\//.test(String(props.href ?? ''))) {
        props.target = '_blank';
        props.rel = ['noopener', 'noreferrer'];
      }
      if (node.tagName === 'img') {
        props.loading = 'lazy';
        if (String(props.src).startsWith('/')) {
          const { width, height } = await sharp(`public${decodeURI(props.src)}`).metadata();
          Object.assign(props, { width, height });
        }
      }
    }
    for (const child of node.children ?? []) await visit(child);
  };
  return visit;
}
