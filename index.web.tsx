import React from 'react';
import { AppRegistry } from 'react-native';
import App from './App';
import { SafeAreaProvider } from 'react-native-safe-area-context';

const Root = () => (
  <SafeAreaProvider>
    <App />
  </SafeAreaProvider>
);

AppRegistry.registerComponent('RNTemplate', () => Root);
AppRegistry.runApplication('RNTemplate', {
  initialProps: {},
  rootTag: document.getElementById('root'),
});