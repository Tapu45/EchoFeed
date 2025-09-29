const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');

module.exports = {
    mode: 'development',
    devtool: 'source-map',
    entry: {
        'background/index': './background/index.ts',
        'content-scripts/chatgpt': './content-scripts/chatgpt.ts',
        'content-scripts/claude': './content-scripts/claude.ts',
        'content-scripts/gemini': './content-scripts/gemini.ts',
        'popup/popup': './popup/popup.ts',
    },
    output: {
        path: path.resolve(__dirname, 'dist'),
        filename: '[name].js',
    },
    resolve: {
        extensions: ['.ts', '.js'],
    },
    module: {
        rules: [
            {
                test: /\.ts$/,
                use: 'ts-loader',
                exclude: /node_modules/,
            },
        ],
    },
    plugins: [
        new CopyPlugin({
            patterns: [
                { from: 'manifest.json', to: 'manifest.json' },
                { from: 'popup/index.html', to: 'popup/index.html' },
                { from: 'popup/styles.css', to: 'popup/styles.css' },
                { from: 'assets', to: 'assets' },
                // Add icons or other assets
                // { from: 'assets', to: 'assets' },
            ],
        }),
    ],
};