module.exports = {
  root: true,
  env: {
    node: true,
    es2021: true,
    browser: true,
  },
  extends: [
    'plugin:vue/vue3-recommended', // 使用 vue3 推荐配置
    '@vue/airbnb', // 修正为正确的 airbnb 配置名称
  ],
  parserOptions: {
    ecmaVersion: 2021,
    sourceType: 'module',
    parser: '@babel/eslint-parser', // 确保已安装 @babel/eslint-parser
  },
  rules: {
    // 调整关键规则
    'import/no-unresolved': 'off',
    'import/extensions': 'off',
    'vue/multi-word-component-names': 'off',
    'max-len': ['error', { code: 120 }],
    'linebreak-style': 'off', // 关闭行尾样式检查
    'comma-dangle': 'off', // 关闭尾随逗号检查
    'arrow-parens': 'off', // 关闭箭头函数参数括号检查
    indent: 'off', // 关闭缩进检查
    'no-trailing-spaces': 'off', // 关闭行尾空格检查
    'prefer-destructuring': 'off', // 关闭对象解构规则
    camelcase: 'off', // 关闭驼峰命名规则
    'vue/max-len': ['error', {
      code: 120, // 或更大
      template: 120, // 允许模板行更长
      tabWidth: 2,
      comments: 120,
      ignorePattern: '',
      ignoreComments: true,
      ignoreTrailingComments: true,
      ignoreUrls: true,
      ignoreStrings: true,
      ignoreTemplateLiterals: true,
      ignoreRegExpLiterals: true,
    }],
    'object-curly-newline': 'off',
  },
};
