const path = require('path');
const glob_entries = require('webpack-glob-entries')
const ExtractTextPlugin = require("extract-text-webpack-plugin");

module.exports = {
    entry: glob_entries(path.resolve(__dirname, './assets/src/*.js')),

    output: {
        path: path.resolve(__dirname, './assets/_dist'),
        filename: '[name].js',
        publicPath: '/assets/_dist',
    },

    devServer: {
        contentBase: './',
    },

    module: {
        rules: [
            {
                test: /\.(js|vue)$/,
                enforce: 'pre',
                exclude: /node_modules/,
                use: {
                    loader: 'eslint-loader',
                    options: {
                        formatter: require('eslint-friendly-formatter')
                    }
                }
            },
            {
                test: /\.scss$/,
                use: ExtractTextPlugin.extract({
                    fallback: "style-loader",
                    use: [
                        'css-loader',
                        'sass-loader'
                    ]
                })
            },
            {
                test: /\.css$/,
                use: ExtractTextPlugin.extract({
                    fallback: "style-loader",
                    use: [
                        'css-loader',
                    ]
                })
            },
            {
                test: /\.js$/,
                exclude: /node_modules/,
                use: [
                    {
                        loader:'babel-loader',
                        options: {
                            presets: ["es2015"]
                        }
                    }
                ]
            },
            {
                test: /\.woff($|\?)|\.woff2($|\?)|\.ttf($|\?)|\.eot($|\?)|\.svg($|\?)/,
                use: ['url-loader']
            }
        ]
    },
    plugins: [
        new ExtractTextPlugin({
            filename: '[name].css',
            allChunks: true
        })
    ],
    resolve: {
      alias: {
        vue: 'vue/dist/vue.js'
      }
    }
};
