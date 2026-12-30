
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getTransactions, type Transaction } from '../services/transactions';

const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril',
  'Mai', 'Juin', 'Juillet', 'Août',
  'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

export default function StatsScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [budget, setBudget] = useState(500);
  const [budgetInput, setBudgetInput] = useState('500');

  const month = selectedDate.getMonth();
  const year = selectedDate.getFullYear();
  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const data = await getTransactions();
        setTransactions(data);

        const savedBudget = await AsyncStorage.getItem(
          `smartbudget_budget_${monthKey}`
        );

        const value = savedBudget ? Number(savedBudget) : 500;
        setBudget(value);
        setBudgetInput(String(value));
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

  const solde = (revenusCentimes - depensesCentimes) / 100;
  const revenus = revenusCentimes / 100;
  const depenses = depensesCentimes / 100;
  const restant = budget - depenses;

  const categories = monthlyTransactions
    .filter((item) => item.type === 'Dépense')
    .reduce((result, item) => {
      result[item.categorie] =
        (result[item.categorie] || 0) + Math.round(item.montant * 100);
      return result;
    }, {} as Record<string, number>);

  const categoryList = Object.entries(categories).sort(
    (a, b) => b[1] - a[1]
  );

  const changeMonth = (direction: number) => {
    setSelectedDate(
      new Date(year, month + direction, 1)
    );
  };

  const saveBudget = async () => {
    const value = Number(budgetInput.replace(',', '.'));

    if (!Number.isFinite(value) || value <= 0) {
      Alert.alert('Erreur', 'Entrez un budget valide et positif.');
      return;
    }

    const roundedValue = Math.round(value * 100) / 100;

    await AsyncStorage.setItem(
      `smartbudget_budget_${monthKey}`,
      String(roundedValue)
    );

    setBudget(roundedValue);
    setBudgetInput(String(roundedValue));

    Alert.alert('Succès', 'Budget modifié avec succès.');
  };

  const formatMAD = (value: number) =>
    `${value.toFixed(2)} MAD`;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={{ width: '100%' }}
        contentContainerStyle={styles.container}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Statistiques</Text>
          <Text style={styles.subtitle}>
            Suivez vos dépenses et votre budget.
          </Text>
        </View>

        {/* MOIS */}
        <View style={styles.monthCard}>
          <Pressable onPress={() => changeMonth(-1)}>
            <Text style={styles.arrow}>‹</Text>
          </Pressable>

          <Text style={styles.monthText}>
            {MONTHS[month]} {year}
          </Text>

          <Pressable onPress={() => changeMonth(1)}>
            <Text style={styles.arrow}>›</Text>
          </Pressable>
        </View>

        {/* TOTALS */}
        <View style={styles.cards}>
          <View style={styles.card}>
            <Text style={styles.label}>Revenus</Text>
            <Text style={styles.income}>
              +{formatMAD(revenus)}
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>Dépenses</Text>
            <Text style={styles.expense}>
              -{formatMAD(depenses)}
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>Solde du mois</Text>
            <Text style={styles.balance}>
              {formatMAD(solde)}
            </Text>
          </View>
        </View>

        {/* BUDGET */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Budget mensuel
          </Text>

          <Text style={styles.budgetValue}>
            {formatMAD(budget)}
          </Text>

          <View style={styles.progressBackground}>
            <View
              style={[
                styles.progress,
                {
                  width: `${Math.min(
                    budget > 0 ? (depenses / budget) * 100 : 0,
                    100
                  )}%`,
                  backgroundColor:
                    depenses > budget ? '#C47791' : '#8E6D9F',
                },
              ]}
            />
          </View>

          <Text style={styles.budgetInfo}>
            {formatMAD(depenses)} utilisés sur {formatMAD(budget)}
          </Text>

          <Text
            style={[
              styles.remaining,
              { color: restant < 0 ? '#C47791' : '#71977C' },
            ]}
          >
            Budget restant : {formatMAD(restant)}
          </Text>

          {depenses > budget && (
            <View style={styles.warning}>
              <Text style={styles.warningText}>
                Attention ! Budget dépassé.
              </Text>
            </View>
          )}

          <Text style={styles.label}>Modifier le budget (MAD)</Text>

          <TextInput
            style={styles.input}
            value={budgetInput}
            onChangeText={setBudgetInput}
            keyboardType="decimal-pad"
            placeholder="Exemple : 500"
          />

          <Pressable
            style={styles.saveButton}
            onPress={saveBudget}
          >
            <Text style={styles.saveButtonText}>
              Enregistrer le budget
            </Text>
          </Pressable>
        </View>

        {/* CATEGORIES */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Dépenses par catégorie
          </Text>

          {categoryList.length === 0 ? (
            <Text style={styles.emptyText}>
              Aucune dépense pour ce mois.
            </Text>
          ) : (
            categoryList.map(([category, amount]) => {
              const percentage =
                depensesCentimes > 0
                  ? (amount / depensesCentimes) * 100
                  : 0;

              return (
                <View key={category} style={styles.categoryCard}>
                  <View style={styles.categoryHeader}>
                    <Text style={styles.categoryName}>
                      {category}
                    </Text>
                    <Text style={styles.categoryAmount}>
                      {formatMAD(amount / 100)}
                    </Text>
                  </View>

                  <View style={styles.progressBackground}>
                    <View
                      style={[
                        styles.progress,
                        { width: `${percentage}%` },
                      ]}
                    />
                  </View>

                  <Text style={styles.percentage}>
                    {percentage.toFixed(1)} %
                  </Text>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F4FA',
  },
  container: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 2000,
    alignSelf: 'center',
    padding: 40,
    gap: 20,
    paddingBottom: 60,
  },
  header: {
    backgroundColor: '#392344',
    padding: 30,
    borderRadius: 20,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#E9DFED',
    fontSize: 16,
    marginTop: 8,
  },
  monthCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  monthText: {
    color: '#392344',
    fontSize: 21,
    fontWeight: 'bold',
  },
  arrow: {
    color: '#8E6D9F',
    fontSize: 35,
    paddingHorizontal: 15,
  },
  cards: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },
  card: {
    flex: 1,
    minWidth: 220,
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E9DFED',
  },
  label: {
    color: '#95869D',
    fontSize: 16,
  },
  income: {
    color: '#71977C',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 10,
  },
  expense: {
    color: '#C47791',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 10,
  },
  balance: {
    color: '#594067',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 10,
  },
  section: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E9DFED',
    gap: 15,
  },
  sectionTitle: {
    color: '#392344',
    fontSize: 23,
    fontWeight: 'bold',
  },
  budgetValue: {
    color: '#594067',
    fontSize: 28,
    fontWeight: 'bold',
  },
  progressBackground: {
    height: 12,
    backgroundColor: '#F0EAF3',
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 8,
  },
  progress: {
    height: '100%',
    backgroundColor: '#8E6D9F',
    borderRadius: 10,
  },
  budgetInfo: {
    color: '#95869D',
    fontSize: 15,
  },
  remaining: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  warning: {
    backgroundColor: '#FCEEF3',
    padding: 13,
    borderRadius: 12,
  },
  warningText: {
    color: '#C47791',
    fontWeight: 'bold',
    fontSize: 15,
  },
  input: {
    backgroundColor: '#F8F4FA',
    borderWidth: 1,
    borderColor: '#E5D9EA',
    borderRadius: 12,
    padding: 15,
    fontSize: 17,
    color: '#392344',
  },
  saveButton: {
    backgroundColor: '#392344',
    padding: 17,
    borderRadius: 13,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  categoryCard: {
    backgroundColor: '#F8F4FA',
    padding: 18,
    borderRadius: 14,
    gap: 8,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryName: {
    color: '#594067',
    fontSize: 17,
    fontWeight: 'bold',
  },
  categoryAmount: {
    color: '#C47791',
    fontSize: 17,
    fontWeight: 'bold',
  },
  percentage: {
    color: '#95869D',
    fontSize: 13,
    textAlign: 'right',
  },
  emptyText: {
    color: '#95869D',
    fontSize: 16,
    paddingVertical: 15,
  },
});
