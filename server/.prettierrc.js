module.exports = {
    bracketSpacing: true,
    endOfLine: 'lf',
    printWidth: 100,
    singleQuote: true,
    tabWidth: 4,
    trailingComma: 'es5',
    importOrder: [
        '^witgames-proto/(.*)$',
        '^witgames-server/(.*)$',
        '^playground/(.*)$',
        '^actions/(.*)$',
        '^[./]',
    ],
    importOrderSeparation: true,
    importOrderSortSpecifiers: true,
    plugins: ['@trivago/prettier-plugin-sort-imports'],
};
