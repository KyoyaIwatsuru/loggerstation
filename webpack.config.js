const path = require('path');
const glob_entries = require('webpack-glob-entries')

module.exports = {
    // context: path.resolve(__dirname, './app/assets/src'),
    entry: glob_entries(path.resolve(__dirname, './app/assets/src/*.js')),

    output: {
        path: path.resolve(__dirname, './app/assets/_dist'),
        filename: '[name].js',
        publicPath: '/assets/_dist',
    },

    devServer: {
        contentBase: './app',
    },

    module: {
        rules: [
            {
                test: /\.scss$/,
                use: ['style-loader', 'css-loader', 'sass-loader']
            },
            {
                test: /\.css$/,
                use: ['style-loader', 'css-loader']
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
    }

};
