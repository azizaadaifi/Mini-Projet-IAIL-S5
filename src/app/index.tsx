
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getTransactions, type Transaction } from '../services/transactions';

const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril',
  'Mai', 'Juin', 'Juillet', 'Août',
  'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [isDesktop, setIsDesktop] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [budget, setBudget] = useState(500);

  const month = selectedDate.getMonth();
  const year = selectedDate.getFullYear();

  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;

  useEffect(() => {
    setIsDesktop(width >= 900);
  }, [width]);

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const data = await getTransactions();
        setTransactions(data);

        const savedBudget = await AsyncStorage.getItem(
          `smartbudget_budget_${monthKey}`
        );

        setBudget(savedBudget ? Number(savedBudget) : 500);
      };

      loadData();
    }, [monthKey])
  );

  const monthlyTransactions = transactions.filter((item) => {
    const parts = item.date.split('/');
    if (parts.length !== 3) return false;

    return (
      Number(parts[1]) === month + 1 &&
      Number(parts[2]) === year
    );
  });

  const revenusCentimes = monthlyTransactions
    .filter((item) => item.type === 'Revenu')
    .reduce((total, item) => total + Math.round(item.montant * 100), 0);

  const depensesCentimes = monthlyTransactions
    .filter((item) => item.type === 'Dépense')
    .reduce((total, item) => total + Math.round(item.montant * 100), 0);

  const revenus = revenusCentimes / 100;
  const depenses = depensesCentimes / 100;
  const solde = (revenusCentimes - depensesCentimes) / 100;
  const budgetRestant = budget - depenses;

  const pourcentage = budget > 0
    ? (depenses / budget) * 100
    : 0;

  const changeMonth = (direction: number) => {
    setSelectedDate(new Date(year, month + direction, 1));
  };

  const formatMAD = (value: number) =>
    `${value.toFixed(2)} MAD`;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Text style={styles.logo}>♡ SmartBudget</Text>

            <View style={styles.profile}>
              <Text style={styles.profileText}>A</Text>
            </View>
          </View>

          <Text style={styles.headerTitle}>Mon budget</Text>
          <Text style={styles.headerSubtitle}>
            Gérez votre argent simplement.
          </Text>
        </View>

        {/* CONTENU */}
        <View style={styles.content}>

          {/* MOIS */}
          <View style={styles.monthRow}>
            <Text style={styles.monthLabel}>Mois :</Text>

            <Pressable
              style={styles.monthSelector}
              onPress={() => changeMonth(-1)}
            >
              <Text style={styles.monthArrow}>‹</Text>
            </Pressable>

            <Text style={styles.month}>
              {MONTHS[month]} {year}
            </Text>

            <Pressable
              style={styles.monthSelector}
              onPress={() => changeMonth(1)}
            >
              <Text style={styles.monthArrow}>›</Text>
            </Pressable>
          </View>

          {/* SOLDE */}
          <View style={styles.balanceCard}>
            <Text style={styles.cardLabel}>SOLDE DU MOIS</Text>

            <Text style={styles.balanceAmount}>
              {formatMAD(solde)}
            </Text>

            <View style={styles.balanceLine} />

            <Text style={styles.balanceDescription}>
              Votre solde disponible actuellement
            </Text>
          </View>

          {/* BUDGET */}
          <Text style={styles.sectionTitle}>
            Vue d'ensemble
          </Text>

          <View style={styles.budgetCard}>
            <View style={styles.budgetHeader}>
              <View>
                <Text style={styles.cardLabel}>Budget restant</Text>

                <Text
                  style={[
                    styles.budgetAmount,
                    budgetRestant < 0 && styles.overBudget,
                  ]}
                >
                  {formatMAD(budgetRestant)}
                </Text>
              </View>

              <View style={styles.percentBadge}>
                <Text style={styles.percentText}>
                  {pourcentage.toFixed(0)} %
                </Text>
              </View>
            </View>

            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(pourcentage, 100)}%`,
                    backgroundColor:
                      depenses > budget ? '#C47791' : '#654477',
                  },
                ]}
              />
            </View>

            <View style={styles.progressLabels}>
              <Text style={styles.progressText}>
                {formatMAD(depenses)} utilisés
              </Text>

              <Text style={styles.progressText}>
                {formatMAD(budget)}
              </Text>
            </View>

            {depenses > budget && (
              <Text style={styles.warningText}>
                Attention ! Budget dépassé.
              </Text>
            )}
          </View>

          {/* REVENUS ET DEPENSES */}
          <View style={[
            styles.statsRow,
            !isDesktop && styles.statsColumn
          ]}>

            <View style={styles.statCard}>
              <View style={styles.statHeader}>
                <View style={styles.statIconIncome}>
                  <Text style={styles.iconText}>↗</Text>
                </View>

                <Text style={styles.statTitle}>Revenus</Text>
              </View>

              <Text style={styles.statDescription}>Total du mois</Text>

              <Text style={styles.incomeAmount}>
                +{formatMAD(revenus)}
              </Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statHeader}>
                <View style={styles.statIconExpense}>
                  <Text style={styles.iconText}>↘</Text>
                </View>

                <Text style={styles.statTitle}>Dépenses</Text>
              </View>

              <Text style={styles.statDescription}>Total du mois</Text>

              <Text style={styles.expenseAmount}>
                -{formatMAD(depenses)}
              </Text>
            </View>

          </View>

          {/* BOUTON TRANSACTION */}
          <Pressable
            style={styles.addButton}
            onPress={() => router.push('/formulaire')}
          >
            <Text style={styles.addButtonText}>＋ Transaction</Text>
          </Pressable>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    width: '100%',
    backgroundColor: '#F8F4FA',
  },

  scroll: {
    flex: 1,
    width: '100%',
  },

  container: {
    flexGrow: 1,
    width: '100%',
    alignSelf: 'stretch',
    paddingBottom: 50,
  },

  content: {
    width: '100%',
    maxWidth: 1500,
    alignSelf: 'center',
    paddingHorizontal: 55,
  },

  header: {
  width: '100%',
  backgroundColor: '#392344',
  paddingHorizontal: 55,
  paddingTop: 35,
  paddingBottom: 45,
  borderRadius: 30,
  marginTop: 20,
},
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
  },

  logo: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
  },

  profile: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#E9DDEE',
    justifyContent: 'center',
    alignItems: 'center',
  },

  profileText: {
    color: '#392344',
    fontSize: 23,
    fontWeight: 'bold',
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 43,
    fontWeight: 'bold',
  },

  headerSubtitle: {
    color: '#E8DCEC',
    fontSize: 18,
    marginTop: 10,
  },

  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 35,
    marginBottom: 22,
  },

  monthLabel: {
    color: '#786780',
    fontSize: 18,
    marginRight: 8,
  },

  monthSelector: {
    paddingHorizontal: 8,
  },

  month: {
    color: '#392344',
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },

  monthArrow: {
    color: '#654477',
    fontSize: 30,
  },

 balanceCard: {
  backgroundColor: '#4A2D59',
  padding: 35,
  borderRadius: 30,
  marginBottom: 35,
  elevation: 5,
},

  cardLabel: {
    color: '#8A7892',
    fontSize: 18,
    fontWeight: '600',
  },

  balanceAmount: {
    color: '#FFFFFF',
    fontSize: 48,
    fontWeight: 'bold',
    marginTop: 14,
    marginBottom: 20,
  },

  balanceLine: {
    height: 1,
    backgroundColor: '#806A8C',
    marginBottom: 17,
  },

  balanceDescription: {
    color: '#E8DCEC',
    fontSize: 17,
  },

  sectionTitle: {
    color: '#392344',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  budgetCard: {
  backgroundColor: '#FFFFFF',
  padding: 30,
  borderRadius: 28,
  borderWidth: 1,
  borderColor: '#E5D9EA',
  marginBottom: 25,
  elevation: 3,
},

  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  budgetAmount: {
    color: '#4A2D59',
    fontSize: 37,
    fontWeight: 'bold',
    marginTop: 12,
  },

  overBudget: {
    color: '#C47791',
  },

  percentBadge: {
    backgroundColor: '#EDE4F1',
    paddingHorizontal: 19,
    paddingVertical: 12,
    borderRadius: 22,
  },

  percentText: {
    color: '#4A2D59',
    fontWeight: 'bold',
    fontSize: 17,
  },

  progressBackground: {
    height: 16,
    backgroundColor: '#EDE5F0',
    borderRadius: 20,
    marginTop: 25,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    borderRadius: 20,
  },

  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },

  progressText: {
    color: '#87788F',
    fontSize: 16,
  },

  warningText: {
    color: '#C47791',
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 15,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 25,
    marginBottom: 25,
  },

  statsColumn: {
    flexDirection: 'column',
  },

  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 30,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: '#E5D9EA',
    elevation: 3,
    minHeight: 175,
  },

  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },

  statIconIncome: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: '#E5EEE7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },

  statIconExpense: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: '#F3E5EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },

  iconText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#392344',
  },

  statTitle: {
    color: '#392344',
    fontSize: 23,
    fontWeight: 'bold',
  },

  statDescription: {
    color: '#87788F',
    fontSize: 16,
    marginBottom: 10,
  },

  incomeAmount: {
    color: '#527B60',
    fontSize: 27,
    fontWeight: 'bold',
  },

  expenseAmount: {
    color: '#B45D78',
    fontSize: 27,
    fontWeight: 'bold',
  },

  addButton: {
    backgroundColor: '#392344',
    paddingVertical: 20,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 20,
    elevation: 4,
  },

  addButtonText: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: 'bold',
  },
});
