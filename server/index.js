
const express = require('express');
const app = express();
const PORT = 3000;
app.use(express.json());
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({
            message: 'Format JSON invalide'
        });
    }

    next(err);
});
const transactions = [
    {
        id: 1,
        libelle: 'Bourse',
        montant: 500,
        type: 'revenu',
        categorie: 'Études',
        date: '2026-12-01'
    },
    {
        id: 2,
        libelle: 'Travail',
        montant: 300,
        type: 'revenu',
        categorie: 'Travail',
        date: '2026-12-02'
    },
    {
        id: 3,
        libelle: 'Transport',
        montant: 100,
        type: 'depense',
        categorie: 'Transport',
        date: '2026-12-03'
    },
    {
        id: 4,
        libelle: 'Courses',
        montant: 150,
        type: 'depense',
        categorie: 'Alimentation',
        date: '2026-12-04'
    },
    {
        id: 5,
        libelle: 'Café',
        montant: 40,
        type: 'depense',
        categorie: 'Alimentation',
        date: '2026-12-05'
    },
    {
        id: 6,
        libelle: 'Fournitures',
        montant: 20,
        type: 'depense',
        categorie: 'Études',
        date: '2026-12-06'
    },
    {
        id: 7,
        libelle: 'Téléphone',
        montant: 15,
        type: 'depense',
        categorie: 'Communication',
        date: '2026-12-07'
    },
    {
        id: 8,
        libelle: 'Loisirs',
        montant: 25,
        type: 'depense',
        categorie: 'Loisirs',
        date: '2026-12-08'
    }
];

const budgetMensuel = 500;
app.get('/revenus/total', (req, res) => {
    const totalRevenus = transactions
        .filter(t => t.type === 'revenu')
        .reduce((total, t) => total + t.montant, 0);

    res.json({
        totalRevenus: totalRevenus
    });
});

app.get('/depenses/total', (req, res) => {
    const totalDepenses = transactions
        .filter(t => t.type === 'depense')
        .reduce((total, t) => total + t.montant, 0);

    res.json({
        totalDepenses: totalDepenses
    });
});

app.get('/solde', (req, res) => {
    const totalRevenus = transactions
        .filter(t => t.type === 'revenu')
        .reduce((total, t) => total + t.montant, 0);

    const totalDepenses = transactions
        .filter(t => t.type === 'depense')
        .reduce((total, t) => total + t.montant, 0);

    const solde = totalRevenus - totalDepenses;

    res.json({
        totalRevenus: totalRevenus,
        totalDepenses: totalDepenses,
        solde: solde
    });
});

app.get('/budget/restant', (req, res) => {
    const totalDepenses = transactions
        .filter(t => t.type === 'depense')
        .reduce((total, t) => total + t.montant, 0);

    const budgetRestant = budgetMensuel - totalDepenses;
let message = '';

if (budgetRestant < 0) {
    message = 'Attention : Vous avez dépassé votre budget mensuel !';
} else {
    message = 'Vous respectez votre budget mensuel.';
}
    res.json({
        budgetMensuel: budgetMensuel,
        totalDepenses: totalDepenses,
        budgetRestant: budgetRestant,
        message: message
    });
});

app.get('/', (req, res) => {
    res.send('Bienvenue dans SmartBudget API !');
});
app.get('/transactions', (req, res) => {
    res.json(transactions);
});

app.get('/transactions/:id', (req, res) => {
    const id = Number(req.params.id);
    const transaction = transactions.find(t => t.id === id);
    if (!transaction) {
        return res.status(404).json({
            message: 'Transaction non trouvée'
        });
    }
    res.json(transaction);
});
app.post('/transactions', (req, res) => {
    if (typeof req.body.montant !== 'number' || !Number.isFinite(req.body.montant)) {
        return res.status(400).json({
            message: 'Le montant doit être un nombre valide'
        });
    }
    if (req.body.montant <= 0) {
        return res.status(400).json({
            message: 'Le montant doit être positif'
        });
    }
    if (Math.round(req.body.montant * 100) !== req.body.montant * 100) {
    return res.status(400).json({
        message: 'Le montant ne doit pas dépasser 2 décimales'
    });
}
if (!req.body.libelle || req.body.libelle.trim() === '') {
    return res.status(400).json({
        message: 'Le libellé est obligatoire'
    });
}
if (!['revenu', 'depense'].includes(req.body.type)) {
    return res.status(400).json({
        message: 'Le type doit être revenu ou depense'
    });
}
if (!req.body.categorie || req.body.categorie.trim() === '') {
    return res.status(400).json({
        message: 'La catégorie est obligatoire'
    });
}
if (!req.body.date || req.body.date.trim() === '') {
    return res.status(400).json({
        message: 'La date est obligatoire'
    });
}
    const nouvelleTransaction = {
        id: transactions.length + 1,
        libelle: req.body.libelle,
        montant: req.body.montant,
        type: req.body.type,
        categorie: req.body.categorie,
        date: req.body.date
    };

    transactions.push(nouvelleTransaction);

    res.status(201).json(nouvelleTransaction);
});


app.put('/transactions/:id', (req, res) => {
    const id = Number(req.params.id);

    const transaction = transactions.find(t => t.id === id);

    if (!transaction) {
        return res.status(404).json({
            message: 'Transaction non trouvée'
        });
    }
if (typeof req.body.montant !== 'number' || !Number.isFinite(req.body.montant)) {
    return res.status(400).json({
        message: 'Le montant doit être un nombre valide'
    });
}
if (req.body.montant <= 0) {
    return res.status(400).json({
        message: 'Le montant doit être positif'
    });
}
if (Math.round(req.body.montant * 100) !== req.body.montant * 100) {
    return res.status(400).json({
        message: 'Le montant ne doit pas dépasser 2 décimales'
    });
}
if (!req.body.libelle || req.body.libelle.trim() === '') {
    return res.status(400).json({
        message: 'Le libellé est obligatoire'
    });
}
if (!['revenu', 'depense'].includes(req.body.type)) {
    return res.status(400).json({
        message: 'Le type doit être revenu ou depense'
    });
}
if (!req.body.categorie || req.body.categorie.trim() === '') {
    return res.status(400).json({
        message: 'La catégorie est obligatoire'
    });
}
if (!req.body.date || req.body.date.trim() === '') {
    return res.status(400).json({
        message: 'La date est obligatoire'
    });
}
    transaction.libelle = req.body.libelle;
    transaction.montant = req.body.montant;
    transaction.type = req.body.type;
    transaction.categorie = req.body.categorie;
    transaction.date = req.body.date;

    res.json({
        message: 'Transaction modifiée avec succès',
        transaction: transaction
    });
});


app.delete('/transactions/:id', (req, res) => {
    const id = Number(req.params.id);

    const index = transactions.findIndex(t => t.id === id);

    if (index === -1) {
        return res.status(404).json({
            message: 'Transaction non trouvée'
        });
    }

    transactions.splice(index, 1);

    res.json({
        message: 'Transaction supprimée avec succès'
    });
});

app.get('/depenses/par-categorie', (req, res) => {
    const statistiques = {};

    transactions
        .filter(t => t.type === 'depense')
        .forEach(t => {
            if (!statistiques[t.categorie]) {
                statistiques[t.categorie] = 0;
            }

            statistiques[t.categorie] += t.montant;
        });

    res.json(statistiques);
});
app.use((err, req, res, next) => {
    console.error(err.stack);

    res.status(500).json({
        message: 'Une erreur interne du serveur est survenue'
    });
});
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});