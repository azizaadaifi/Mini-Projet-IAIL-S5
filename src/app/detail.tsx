
import { useCallback, useState } from 'react';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  getTransactions,
  deleteTransaction,
  Transaction,
} from '../services/transactions';

export default function DetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [transaction, setTransaction] = useState<Transaction | null>(null);

  const loadTransaction = async () => {
    const data = await getTransactions();
    const found = data.find(item => item.id === Number(id));
    setTransaction(found || null);
  };

  useFocusEffect(
    useCallback(() => {
      loadTransaction();
    }, [id])
  );

  const handleDelete = () => {
    Alert.alert(
      'Confirmation',
      'Voulez-vous supprimer cette transaction ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            await deleteTransaction(Number(id));
            router.replace('/explore');
          },
        },
      ]
    );
  };

  if (!transaction) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            Transaction introuvable
          </Text>
          <Pressable
            style={styles.button}
            onPress={() => router.back()}
          >
            <Text style={styles.buttonText}>Retour</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>

        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.logo}>♡ SmartBudget</Text>
          <Text style={styles.title}>Détail</Text>
          <Text style={styles.subtitle}>
            Informations de votre transaction.
          </Text>
        </View>

        {/* TRANSACTION */}
        <View style={styles.card}>
          <View
            style={[
              styles.icon,
              transaction.type === 'Revenu'
                ? styles.incomeBg
                : styles.expenseBg,
            ]}
          >
            <Text style={styles.iconText}>
              {transaction.type === 'Revenu' ? '↗' : '↙'}
            </Text>
          </View>

          <Text style={styles.libelle}>
            {transaction.libelle}
          </Text>

          <Text
            style={[
              styles.amount,
              transaction.type === 'Revenu'
                ? styles.income
                : styles.expense,
            ]}
          >
            {transaction.type === 'Revenu' ? '+' : '-'}
            {transaction.montant} MAD
          </Text>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.label}>Type</Text>
            <Text style={styles.value}>{transaction.type}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Catégorie</Text>
            <Text style={styles.value}>{transaction.categorie}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Date</Text>
            <Text style={styles.value}>{transaction.date}</Text>
          </View>
        </View>

        {/* MODIFIER */}
        <Pressable
          style={styles.button}
          onPress={() =>
            router.push({
              pathname: '/formulaire',
              params: { id: String(transaction.id) },
            })
          }
        >
          <Text style={styles.buttonText}>
            ✎  Modifier la transaction
          </Text>
        </Pressable>

        {/* SUPPRIMER */}
        <Pressable
          style={styles.deleteButton}
          onPress={handleDelete}
        >
          <Text style={styles.deleteText}>
            Supprimer la transaction
          </Text>
        </Pressable>

        {/* RETOUR */}
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>← Retour</Text>
        </Pressable>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F8F4FA',
  },

  container: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 1400,
    alignSelf: 'center',
    paddingHorizontal: 30,
    paddingBottom: 40,
  },

  header: {
    backgroundColor: '#392344',
    padding: 35,
    borderRadius: 25,
    marginTop: 15,
    marginBottom: 30,
  },

  logo: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 25,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#E9DFED',
    fontSize: 16,
    marginTop: 10,
  },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 35,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#E9DFED',
    alignItems: 'center',
    marginBottom: 25,
  },

  icon: {
    width: 65,
    height: 65,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  incomeBg: {
    backgroundColor: '#EAF3EC',
  },

  expenseBg: {
    backgroundColor: '#F7EAF0',
  },

  iconText: {
    fontSize: 32,
    color: '#8E6D9F',
    fontWeight: 'bold',
  },

  libelle: {
    color: '#392344',
    fontSize: 27,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  amount: {
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 12,
  },

  income: {
    color: '#71977C',
  },

  expense: {
    color: '#C47791',
  },

  divider: {
    height: 1,
    backgroundColor: '#E9DFED',
    width: '100%',
    marginVertical: 28,
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1EAF3',
  },

  label: {
    color: '#95869D',
    fontSize: 17,
  },

  value: {
    color: '#392344',
    fontSize: 17,
    fontWeight: 'bold',
  },

  button: {
    backgroundColor: '#8E6D9F',
    padding: 19,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 15,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },

  deleteButton: {
    backgroundColor: '#F7EAF0',
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 15,
  },

  deleteText: {
    color: '#C47791',
    fontSize: 16,
    fontWeight: 'bold',
  },

  backButton: {
    padding: 15,
    alignItems: 'center',
  },

  backText: {
    color: '#654477',
    fontSize: 17,
    fontWeight: 'bold',
  },

  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },

  emptyText: {
    color: '#392344',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
});
