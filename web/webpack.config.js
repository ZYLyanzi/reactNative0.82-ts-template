const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const webpack = require('webpack');

module.exports = {
  mode: 'development',//production
  entry: path.resolve(__dirname, '../index.web.tsx'),
  output: {
    filename: 'bundle.[contenthash].js',
    path: path.resolve(__dirname, '../dist'),
    clean: true,
    publicPath: '/',
  },
  resolve: {
    alias: {
      'react-native$': 'react-native-web',
      'react-native-safe-area-context$': path.resolve(__dirname, '../node_modules/react-native-safe-area-context/lib/module/index.js'),
      '@react-native-async-storage/async-storage$': path.resolve(__dirname, '../node_modules/@react-native-async-storage/async-storage/lib/commonjs/index.js'),
      '@react-native-async-storage/async-storage/lib/module/index.js': path.resolve(__dirname, '../node_modules/@react-native-async-storage/async-storage/lib/commonjs/index.js'),
    },
    extensions: ['.web.tsx', '.web.ts', '.tsx', '.ts', '.web.js', '.mjs', '.js', '.json'],
    mainFields: ['browser', 'main', 'module', 'react-native'],
    fullySpecified: false,
    byDependency: {
      esm: {
        fullySpecified: false,
      },
    },
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@react-native/babel-preset', '@babel/preset-typescript'],
          },
        },
      },
      {
        test: /\.tsx?$/,
        include: /node_modules\/react-native-safe-area-context\/src/,
        use: {
          loader: 'ts-loader',
          options: {
            transpileOnly: true,
          },
        },
      },
      {
        test: /\.(png|jpe?g|gif|svg)$/,
        type: 'asset/resource',
      },
      {
        test: /\.(ttf|otf|woff2?)$/,
        type: 'asset/resource',
      },
    ],
  },
  devServer: {
    static: {
      directory: __dirname,
    },
    port: 3000,
    hot: true,
    historyApiFallback: true,
    open: true,
  },
  devtool: 'eval-cheap-module-source-map',
  plugins: [
    new HtmlWebpackPlugin({
      template: path.resolve(__dirname, 'index.html'),
    }),
    new webpack.ProvidePlugin({
      process: 'process/browser',
    }),
    new webpack.DefinePlugin({
      'process.env': JSON.stringify({
        API_BASE_URL: process.env.API_BASE_URL || 'https://uatfbd.fujfu.com',
        API_TIMEOUT: process.env.API_TIMEOUT || '10000',
        DEBUG_MODE: process.env.DEBUG_MODE ?? 'true',
        LOG_LEVEL: process.env.LOG_LEVEL || 'debug',
        APP_ENV: process.env.APP_ENV || 'development',
      }),
    }),
  ],
};