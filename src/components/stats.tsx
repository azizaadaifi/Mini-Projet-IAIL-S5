
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function StatsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>♡ SmartBudget</Text>
        <Text style={styles.title}>Statistiques</Text>
        <Text style={styles.subtitle}>
          Analysez vos revenus et vos dépenses.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Statistiques</Text>
        <Text style={styles.message}>
          Vos statistiques seront affichées ici.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF7FC',
  },
  header: {
    backgroundColor: '#8E6D9F',
    padding: 35,
    paddingTop: 45,
  },
  logo: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
    marginBottom: 25,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 35,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#F3EAF6',
    fontSize: 16,
    marginTop: 8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    margin: 25,
    padding: 25,
    borderRadius: 16,
  },
  cardTitle: {
    color: '#594067',
    fontSize: 22,
    fontWeight: 'bold',
  },
  message: {
    color: '#95869D',
    fontSize: 16,
    marginTop: 15,
  },
});