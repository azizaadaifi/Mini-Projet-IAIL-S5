
import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  getTransactions,
  deleteTransaction,
  Transaction,
} from '../services/transactions';

export default function TransactionsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Toutes');

  // Charger les transactions
  const loadTransactions = async () => {
    const data = await getTransactions();
    setTransactions(data.reverse());
  };

  useFocusEffect(
    useCallback(() => {
      loadTransactions();
    }, [])
  );

  // Recherche et filtres
  const filtered = transactions.filter((item) => {
    const recherche =
      item.libelle.toLowerCase().includes(search.toLowerCase()) ||
      item.categorie.toLowerCase().includes(search.toLowerCase());

    const type = filter === 'Toutes' || item.type === filter;

    return recherche && type;
  });

  // Supprimer une transaction
  const handleDelete = (id: number) => {
    Alert.alert(
      'Confirmation',
      'Voulez-vous supprimer cette transaction ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            await deleteTransaction(id);
            await loadTransactions();
          },
        },
      ]
    );
  };

  // Ouvrir les détails
  const openDetails = (id: number) => {
    router.push({
      pathname: '/detail',
      params: { id: String(id) },
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          width >= 768 && styles.desktop,
        ]}
      >
        {/* HEADER */}
        <View
          style={[
            styles.header,
            {
              marginHorizontal: width >= 768 ? -55 : -20,
              paddingHorizontal: width >= 768 ? 55 : 24,
            },
          ]}
        >
          <View style={styles.headerTop}>
            <Text style={styles.logo}>♡ SmartBudget</Text>

            <View style={styles.profile}>
              <Text style={styles.profileText}>A</Text>
            </View>
          </View>

          <Text style={styles.title}>Historique</Text>

          <Text style={styles.subtitle}>
            Retrouvez toutes vos opérations financières.
          </Text>
        </View>

        {/* MOIS */}
        <View style={styles.monthRow}>
          <Text style={styles.label}>Historique de :</Text>
          <Text style={styles.month}>Toutes les dates</Text>
        </View>

        {/* RECHERCHE */}
        <TextInput
          style={styles.search}
          placeholder="⌕  Rechercher une transaction..."
          placeholderTextColor="#A394AA"
          value={search}
          onChangeText={setSearch}
        />

        {/* FILTRES */}
        <View style={styles.filters}>
          {['Toutes', 'Revenu', 'Dépense'].map((item) => (
            <Pressable
              key={item}
              onPress={() => setFilter(item)}
              style={[
                styles.filterButton,
                filter === item && styles.activeFilter,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === item && styles.activeText,
                ]}
              >
                {item === 'Revenu'
                  ? 'Revenus'
                  : item === 'Dépense'
                  ? 'Dépenses'
                  : item}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* LISTE */}
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Mes transactions</Text>

          <Text style={styles.count}>
            {filtered.length} opération(s)
          </Text>
        </View>

        <Text style={styles.description}>
          La liste présente le type et le montant de chaque transaction,
          avec recherche et filtres.
        </Text>

        {filtered.length > 0 ? (
          filtered.map((item) => (
            <View style={styles.card} key={item.id}>
              <Pressable
                style={styles.left}
                onPress={() => openDetails(item.id)}
              >
                <View
                  style={[
                    styles.icon,
                    item.type === 'Revenu'
                      ? styles.incomeBg
                      : styles.expenseBg,
                  ]}
                >
                  <Text style={styles.iconText}>
                    {item.type === 'Revenu' ? '↗' : '↙'}
                  </Text>
                </View>

                <View style={styles.transactionInfo}>
                  <Text style={styles.name}>{item.libelle}</Text>

                  <Text style={styles.category}>
                    {item.type} • {item.categorie}
                  </Text>

                  <Text style={styles.date}>{item.date}</Text>

                  <Text style={styles.detailsLink}>
                    Voir les détails →
                  </Text>
                </View>
              </Pressable>

              <View style={styles.right}>
                <Text
                  style={[
                    styles.amount,
                    item.type === 'Revenu'
                      ? styles.income
                      : styles.expense,
                  ]}
                >
                  {item.type === 'Revenu' ? '+' : '-'}
                  {item.montant} MAD
                </Text>

                <Pressable
                  onPress={() => handleDelete(item.id)}
                  style={styles.deleteButton}
                >
                  <Text style={styles.deleteText}>Supprimer</Text>
                </Pressable>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>
              Aucune transaction trouvée
            </Text>

            <Text style={styles.category}>
              Ajoutez une transaction ou essayez une autre recherche.
            </Text>
          </View>
        )}

        {/* AJOUTER */}
        <Pressable
          style={styles.addButton}
          onPress={() => router.push('/formulaire')}
        >
          <Text style={styles.addText}>＋ Ajouter</Text>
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
    paddingHorizontal: 20,
    paddingBottom: 35,
  },

  desktop: {
    maxWidth: 2000,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 55,
  },

  header: {
    backgroundColor: '#392344',
    paddingTop: 28,
    paddingBottom: 38,
    borderRadius: 25,
    marginBottom: 30,
  },

  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },

  logo: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
  },

  profile: {
    width: 48,
    height: 48,
    borderRadius: 25,
    backgroundColor: '#F2E8F5',
    alignItems: 'center',
    justifyContent: 'center',
  },

  profileText: {
    color: '#79578C',
    fontSize: 22,
    fontWeight: 'bold',
  },

  title: {
    color: '#FFFFFF',
    fontSize: 42,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#E9DFED',
    fontSize: 16,
    marginTop: 10,
  },

  monthRow: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 8,
    flexWrap: 'wrap',
  },

  label: {
    color: '#95869D',
    fontSize: 16,
  },

  month: {
    color: '#392344',
    fontWeight: 'bold',
    fontSize: 17,
  },

  search: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E9DFED',
    borderRadius: 15,
    paddingHorizontal: 18,
    height: 58,
    fontSize: 16,
    marginBottom: 18,
  },

  filters: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 25,
  },

  filterButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E9DFED',
    borderRadius: 13,
    paddingVertical: 15,
    alignItems: 'center',
  },

  activeFilter: {
    backgroundColor: '#8E6D9F',
    borderColor: '#8E6D9F',
  },

  filterText: {
    color: '#806B8A',
    fontWeight: '600',
  },

  activeText: {
    color: '#FFFFFF',
  },

  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },

  listTitle: {
    color: '#392344',
    fontSize: 28,
    fontWeight: 'bold',
  },

  count: {
    color: '#95869D',
    fontSize: 14,
  },

  description: {
    color: '#95869D',
    fontSize: 14,
    marginBottom: 18,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#E9DFED',
    padding: 18,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },

  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  transactionInfo: {
    flex: 1,
  },

  right: {
    alignItems: 'flex-end',
    gap: 10,
  },

  icon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  incomeBg: {
    backgroundColor: '#EAF3EC',
  },

  expenseBg: {
    backgroundColor: '#F7EAF0',
  },

  iconText: {
    color: '#8E6D9F',
    fontSize: 24,
    fontWeight: 'bold',
  },

  name: {
    color: '#392344',
    fontSize: 18,
    fontWeight: 'bold',
  },

  category: {
    color: '#95869D',
    fontSize: 14,
    marginTop: 5,
  },

  date: {
    color: '#AA99B1',
    fontSize: 12,
    marginTop: 4,
  },

  detailsLink: {
    color: '#8E6D9F',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 6,
  },

  amount: {
    fontSize: 16,
    fontWeight: 'bold',
  },

  income: {
    color: '#71977C',
  },

  expense: {
    color: '#C47791',
  },

  deleteButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: '#F7EAF0',
    borderRadius: 8,
  },

  deleteText: {
    color: '#C47791',
    fontSize: 12,
    fontWeight: '600',
  },

  empty: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 30,
    alignItems: 'center',
  },

  emptyTitle: {
    color: '#594067',
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: 8,
  },

  addButton: {
    backgroundColor: '#8E6D9F',
    paddingVertical: 19,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 15,
  },

  addText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
