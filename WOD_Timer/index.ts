import { createElement } from 'react';
import { registerRootComponent } from 'expo';
import { LocaleProvider } from '@wod/ui';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import App from './App';

function Root() {
  return createElement(SafeAreaProvider, null, createElement(LocaleProvider, null, createElement(App)));
}

registerRootComponent(Root);
