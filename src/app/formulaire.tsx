
import { useCallback, useState } from 'react';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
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
import {
  addTransaction,
  getTransactions,
  updateTransaction,
  type Transaction,
} from '../services/transactions';

export default function FormulaireScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const isEditing = !!id;

  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [type, setType] = useState<'revenu' | 'depense'>('depense');
  const [categorie, setCategorie] = useState('');
  const [date, setDate] = useState('29/12/2026');
  const [loading, setLoading] = useState(false);

  // Charger les anciennes informations en mode modification
  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        if (!id) return;

        const transactions = await getTransactions();
        const item = transactions.find(t => t.id === Number(id));

        if (item) {
          setLibelle(item.libelle);
          setMontant(String(item.montant));
          setCategorie(item.categorie);
          setDate(item.date);
          setType(item.type === 'Revenu' ? 'revenu' : 'depense');
        }
      };

      loadData();
    }, [id])
  );

  const handleSubmit = async () => {
    if (
      !libelle.trim() ||
      !montant.trim() ||
      !categorie.trim() ||
      !date.trim()
    ) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs.');
      return;
    }

    const amount = Number(montant.replace(',', '.'));

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !/^\d+(\.\d{1,2})?$/.test(montant.replace(',', '.'))
    ) {
      Alert.alert(
        'Erreur',
        'Le montant doit être positif avec maximum 2 décimales.'
      );
      return;
    }

    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(date)) {
      Alert.alert('Erreur', 'La date doit être au format JJ/MM/AAAA.');
      return;
    }

    const transaction = {
      id: isEditing ? Number(id) : Date.now(),
      libelle: libelle.trim(),
      montant: Math.round(amount * 100) / 100,
      type: type === 'revenu' ? 'Revenu' as const : 'Dépense' as const,
      categorie: categorie.trim(),
      date,
    };

    try {
      setLoading(true);

      if (isEditing) {
        await updateTransaction(transaction);
      } else {
        await addTransaction(transaction);
      }

      Alert.alert(
        'Succès',
        isEditing
          ? 'Transaction modifiée avec succès.'
          : 'Transaction ajoutée avec succès.',
        [
          {
            text: 'OK',
            onPress: () => router.replace(
              isEditing ? `/detail?id=${id}` : '/explore'
            ),
          },
        ]
      );
    } catch (error) {
      console.log('Erreur:', error);
      Alert.alert('Erreur', 'Impossible d’enregistrer la transaction.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>

        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.logo}>♡ SmartBudget</Text>

          <Text style={styles.title}>
            {isEditing ? 'Modifier la transaction' : 'Nouvelle transaction'}
          </Text>

          <Text style={styles.subtitle}>
            {isEditing
              ? 'Modifiez les informations de votre opération.'
              : 'Ajoutez facilement une opération financière.'}
          </Text>
        </View>

        {/* FORMULAIRE */}
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>
            Informations générales
          </Text>

          <Text style={styles.label}>Type de transaction</Text>

          <View style={styles.typeRow}>
            <Pressable
              style={[
                styles.typeButton,
                type === 'depense' && styles.activeExpense,
              ]}
              onPress={() => setType('depense')}
            >
              <Text
                style={[
                  styles.typeText,
                  type === 'depense' && styles.activeTypeText,
                ]}
              >
                ↘ Dépense
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.typeButton,
                type === 'revenu' && styles.activeIncome,
              ]}
              onPress={() => setType('revenu')}
            >
              <Text
                style={[
                  styles.typeText,
                  type === 'revenu' && styles.activeTypeText,
                ]}
              >
                ↗ Revenu
              </Text>
            </Pressable>
          </View>

          <Text style={styles.label}>Libellé</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex : Courses, Salaire..."
            placeholderTextColor="#AA99B1"
            value={libelle}
            onChangeText={setLibelle}
          />

          <Text style={styles.label}>Montant (MAD)</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex : 200"
            placeholderTextColor="#AA99B1"
            value={montant}
            onChangeText={setMontant}
            keyboardType="decimal-pad"
          />

          <Text style={styles.label}>Catégorie</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex : Alimentation, Transport..."
            placeholderTextColor="#AA99B1"
            value={categorie}
            onChangeText={setCategorie}
          />

          <Text style={styles.label}>Date</Text>
          <TextInput
            style={styles.input}
            placeholder="JJ/MM/AAAA"
            placeholderTextColor="#AA99B1"
            value={date}
            onChangeText={setDate}
          />

          <Pressable
            style={[
              styles.submitButton,
              loading && styles.disabledButton,
            ]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.submitText}>
              {loading
                ? 'Enregistrement...'
                : isEditing
                ? '✓ Enregistrer les modifications'
                : '＋ Enregistrer'}
            </Text>
          </Pressable>

          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backText}>Annuler</Text>
          </Pressable>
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
    paddingHorizontal: 55,
    paddingBottom: 60,
  },

  header: {
    backgroundColor: '#392344',
    marginHorizontal: -30,
    paddingHorizontal: 55,
    paddingTop: 35,
    paddingBottom: 45,
    borderRadius: 30,
    marginBottom: 30,
  },

  logo: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 28,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 43,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#E8DCEC',
    fontSize: 18,
    marginTop: 10,
  },

  formCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    padding: 35,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: '#E5D9EA',
    elevation: 3,
    marginTop: 5,
  },

  sectionTitle: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#392344',
    marginBottom: 25,
  },

  label: {
    color: '#6F577B',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    marginTop: 20,
  },

  typeRow: {
    flexDirection: 'row',
    gap: 15,
  },

  typeButton: {
    flex: 1,
    padding: 17,
    alignItems: 'center',
    borderRadius: 14,
    backgroundColor: '#F3EAF6',
    borderWidth: 1,
    borderColor: '#E5D9EA',
  },

  activeExpense: {
    backgroundColor: '#C47791',
    borderColor: '#C47791',
  },

  activeIncome: {
    backgroundColor: '#71977C',
    borderColor: '#71977C',
  },

  typeText: {
    color: '#806B8A',
    fontSize: 16,
    fontWeight: 'bold',
  },

  activeTypeText: {
    color: '#FFFFFF',
  },

  input: {
    height: 58,
    backgroundColor: '#FBF8FC',
    borderWidth: 1,
    borderColor: '#E5D9EA',
    borderRadius: 13,
    paddingHorizontal: 18,
    fontSize: 16,
    color: '#392344',
  },

  submitButton: {
    backgroundColor: '#8E6D9F',
    padding: 19,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 32,
  },

  disabledButton: {
    opacity: 0.6,
  },

  submitText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },

  backButton: {
    padding: 15,
    alignItems: 'center',
    marginTop: 8,
  },

  backText: {
    color: '#806B8A',
    fontSize: 16,
    fontWeight: '600',
  },
});
