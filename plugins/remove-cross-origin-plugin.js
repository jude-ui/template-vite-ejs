// remove-cross-origin-plugin.js

const removeCrossOriginPlugin = () => {
  return {
    name: 'remove-crossorigin',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml(html) {
      return html.replace(/\s+crossorigin(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?/gi, '');
    },
  };
};

export {
  removeCrossOriginPlugin
};