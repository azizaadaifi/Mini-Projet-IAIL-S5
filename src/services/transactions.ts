
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Transaction = {
  id: number;
  libelle: string;
  montant: number;
  type: 'Revenu' | 'Dépense';
  categorie: string;
  date: string;
};

const STORAGE_KEY = 'smartbudget_transactions';

// Récupérer les transactions
export async function getTransactions(): Promise<Transaction[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.log('Erreur lecture:', error);
    return [];
  }
}

// Ajouter une transaction
export async function addTransaction(
  transaction: Transaction
): Promise<void> {
  const transactions = await getTransactions();
  transactions.push(transaction);

  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(transactions)
  );
}

// Modifier une transaction
export async function updateTransaction(
  updatedTransaction: Transaction
): Promise<void> {
  const transactions = await getTransactions();

  const updated = transactions.map(item =>
    item.id === updatedTransaction.id
      ? updatedTransaction
      : item
  );

  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updated)
  );
}

// Supprimer une transaction
export async function deleteTransaction(id: number): Promise<void> {
  const transactions = await getTransactions();

  const updated = transactions.filter(item => item.id !== id);

  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updated)
  );
}
