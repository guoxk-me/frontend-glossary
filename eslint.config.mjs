import antfu from '@antfu/eslint-config'
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(antfu({
  vue: true,
  typescript: true,
  ignores: [
    'docs/prototypes/**',
    '.data/**',
    'playwright-report/**',
    'test-results/**',
  ],
}), {
  // AI modified: business controls must reuse ui components instead of rebuilding native controls.
  name: 'glossary/shared-controls',
  files: ['app/**/*.vue'],
  ignores: ['app/components/ui/**'],
  rules: {
    'vue/no-restricted-html-elements': [
      'error',
      {
        element: [
          'button',
          'input',
          'select',
          'textarea',
          'option',
          'details',
          'summary',
          'table',
          'thead',
          'tbody',
          'tr',
          'th',
          'td',
          'progress',
          'meter',
          'dialog',
        ],
        message: 'Use the corresponding component from app/components/ui.',
      },
    ],
  },
}, {
  // AI modified: content frontmatter must be parsed as YAML instead of Markdown link syntax.
  name: 'glossary/markdown-frontmatter',
  files: ['**/*.md'],
  languageOptions: { frontmatter: 'yaml' },
})
