
import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import AppTabs from '@/components/app-tabs';

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  if (!ready) {
    return <View style={{ flex: 1, backgroundColor: '#F8F4FA' }} />;
  }

  return <AppTabs />;
}
