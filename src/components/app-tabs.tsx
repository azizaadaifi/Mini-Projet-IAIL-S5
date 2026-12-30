import { Colors } from '@/constants/theme';
import { NativeTabs } from 'expo-router/native-tabs';
import { useColorScheme } from 'react-native';
export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  return (
    <NativeTabs
      backgroundColor={colors.background}
      indicatorColor={colors.backgroundElement}
      labelStyle={{ selected: { color: colors.text } }}
    >
  <NativeTabs.Trigger name="index">
  <NativeTabs.Trigger.Label>Accueil</NativeTabs.Trigger.Label>
  </NativeTabs.Trigger>
<NativeTabs.Trigger name="transactions">
  <NativeTabs.Trigger.Label>Transactions</NativeTabs.Trigger.Label>
</NativeTabs.Trigger>
<NativeTabs.Trigger name="statistics">
<NativeTabs.Trigger.Label>Statistiques</NativeTabs.Trigger.Label>
</NativeTabs.Trigger>
    </NativeTabs>
  );
}
