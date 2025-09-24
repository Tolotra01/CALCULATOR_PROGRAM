class Calculatrice {
    constructor() {
        this.saisieActuelle = '0';
        this.expressionCalcul = '';
        this.doitReinitialiserAffichage = false;
        this.historiqueCalculs = this.chargerHistorique();
        
        this.affichageExpression = document.getElementById('expression');
        this.affichageResultat = document.getElementById('result');
        this.conteneurHistorique = document.getElementById('history');
        this.boutonTheme = document.getElementById('theme-toggle');
        this.boutonEffacerHistorique = document.getElementById('clear-history');
        
        this.initialiserEvenements();
        this.initialiserTheme();
        this.afficherHistorique();
        this.mettreAJourAffichage();
    }
    
    initialiserEvenements() {
        // Boutons de la calculatrice
        document.querySelectorAll('.btn').forEach(bouton => {
            bouton.addEventListener('click', (e) => {
                const action = e.target.dataset.action;
                const valeur = e.target.dataset.value;
                
                switch (action) {
                    case 'number':
                        this.saisirNombre(valeur);
                        break;
                    case 'operator':
                        this.saisirOperateur(valeur);
                        break;
                    case 'decimal':
                        this.saisirVirgule();
                        break;
                    case 'equals':
                        this.calculer();
                        break;
                    case 'clear':
                        this.effacer();
                        break;
                    case 'delete':
                        this.supprimer();
                        break;
                }
            });
        });
        
        // Support clavier
        document.addEventListener('keydown', (e) => {
            this.gererClavier(e);
        });
        
        // Basculer le thème
        this.boutonTheme.addEventListener('click', () => {
            this.basculerTheme();
        });
        
        // Effacer l'historique
        this.boutonEffacerHistorique.addEventListener('click', () => {
            this.effacerHistorique();
        });
    }
    
    gererClavier(e) {
        e.preventDefault();
        
        if (e.key >= '0' && e.key <= '9') {
            this.saisirNombre(e.key);
        } else if (['+', '-', '*', '/'].includes(e.key)) {
            this.saisirOperateur(e.key);
        } else if (e.key === '.') {
            this.saisirVirgule();
        } else if (e.key === 'Enter' || e.key === '=') {
            this.calculer();
        } else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
            this.effacer();
        } else if (e.key === 'Backspace') {
            this.supprimer();
        }
    }
    
    saisirNombre(nombre) {
        if (this.doitReinitialiserAffichage) {
            this.saisieActuelle = nombre;
            this.doitReinitialiserAffichage = false;
        } else {
            this.saisieActuelle = this.saisieActuelle === '0' ? nombre : this.saisieActuelle + nombre;
        }
        this.mettreAJourAffichage();
    }
    
    saisirOperateur(operateur) {
        if (this.expressionCalcul && !this.doitReinitialiserAffichage) {
            this.calculer();
        }
        
        this.expressionCalcul = this.saisieActuelle + ' ' + this.obtenirSymboleOperateur(operateur) + ' ';
        this.doitReinitialiserAffichage = true;
        this.mettreAJourAffichage();
    }
    
    saisirVirgule() {
        if (this.doitReinitialiserAffichage) {
            this.saisieActuelle = '0.';
            this.doitReinitialiserAffichage = false;
        } else if (!this.saisieActuelle.includes('.')) {
            this.saisieActuelle += '.';
        }
        this.mettreAJourAffichage();
    }
    
    supprimer() {
        if (this.saisieActuelle.length > 1) {
            this.saisieActuelle = this.saisieActuelle.slice(0, -1);
        } else {
            this.saisieActuelle = '0';
        }
        this.mettreAJourAffichage();
    }
    
    effacer() {
        this.saisieActuelle = '0';
        this.expressionCalcul = '';
        this.doitReinitialiserAffichage = false;
        this.mettreAJourAffichage();
    }
    
    calculer() {
        if (!this.expressionCalcul) return;
        
        try {
            const expressionComplete = this.expressionCalcul + this.saisieActuelle;
            const expressionMath = this.convertirEnExpressionMath(expressionComplete);
            const resultat = this.evaluerExpression(expressionMath);
            
            if (resultat === Infinity || resultat === -Infinity) {
                throw new Error('Division par zéro');
            }
            
            if (isNaN(resultat)) {
                throw new Error('Calcul invalide');
            }
            
            const resultatFormate = this.formaterNombre(resultat);
            
            // Ajouter à l'historique
            this.ajouterAHistorique(expressionComplete, resultatFormate);
            
            this.saisieActuelle = resultatFormate.toString();
            this.expressionCalcul = '';
            this.doitReinitialiserAffichage = true;
            
        } catch (erreur) {
            this.saisieActuelle = 'Erreur';
            this.expressionCalcul = '';
            this.doitReinitialiserAffichage = true;
        }
        
        this.mettreAJourAffichage();
    }
    
    convertirEnExpressionMath(expression) {
        return expression
            .replace(/×/g, '*')
            .replace(/÷/g, '/');
    }
    
    evaluerExpression(expression) {
        // Méthode  pour évaluer l'expression
        const nombres = expression.split(/[\+\-\*\/]/).map(parseFloat);
        const operateurs = expression.match(/[\+\-\*\/]/g);
        
        if (!operateurs) return nombres[0];
        
        let resultat = nombres[0];
        
        for (let i = 0; i < operateurs.length; i++) {
            const operateur = operateurs[i];
            const nombreSuivant = nombres[i + 1];
            
            switch (operateur) {
                case '+':
                    resultat += nombreSuivant;
                    break;
                case '-':
                    resultat -= nombreSuivant;
                    break;
                case '*':
                    resultat *= nombreSuivant;
                    break;
                case '/':
                    if (nombreSuivant === 0) {
                        throw new Error('Division par zéro');
                    }
                    resultat /= nombreSuivant;
                    break;
            }
        }
        
        return resultat;
    }
    
    formaterNombre(nombre) {
        if (Number.isInteger(nombre)) {
            return nombre.toString();
        }
        
        // Limiter à 10 décimales maximum
        const nombreFormate = parseFloat(nombre.toFixed(10));
        return nombreFormate.toString();
    }
    
    obtenirSymboleOperateur(operateur) {
        const symboles = {
            '+': '+',
            '-': '-',
            '*': '×',
            '/': '÷'
        };
        return symboles[operateur] || operateur;
    }
    
    mettreAJourAffichage() {
        this.affichageExpression.textContent = this.expressionCalcul;
        this.affichageResultat.textContent = this.saisieActuelle;
    }
    
    ajouterAHistorique(expression, resultat) {
        const elementHistorique = {
            expression: expression,
            resultat: resultat,
            horodatage: new Date().toLocaleString('fr-FR')
        };
        
        this.historiqueCalculs.unshift(elementHistorique);
        
        // Limiter l'historique à 50 entrées
        if (this.historiqueCalculs.length > 50) {
            this.historiqueCalculs = this.historiqueCalculs.slice(0, 50);
        }
        
        this.sauvegarderHistorique();
        this.afficherHistorique();
    }
    
    afficherHistorique() {
        if (this.historiqueCalculs.length === 0) {
            this.conteneurHistorique.innerHTML = '<p class="aucun-historique">Aucun calcul effectué</p>';
            return;
        }
        
        this.conteneurHistorique.innerHTML = this.historiqueCalculs.map(element => `
            <div class="element-historique" data-expression="${element.expression}" data-resultat="${element.resultat}">
                <div class="expression-historique">${element.expression}</div>
                <div class="resultat-historique">= ${element.resultat}</div>
            </div>
        `).join('');
        
        // Permettre de cliquer sur un élément de l'historique pour réutiliser le résultat
        document.querySelectorAll('.element-historique').forEach(element => {
            element.addEventListener('click', () => {
                const resultat = element.dataset.resultat;
                this.saisieActuelle = resultat;
                this.expressionCalcul = '';
                this.doitReinitialiserAffichage = true;
                this.mettreAJourAffichage();
            });
        });
    }
    
    effacerHistorique() {
        this.historiqueCalculs = [];
        this.sauvegarderHistorique();
        this.afficherHistorique();
    }
    
    sauvegarderHistorique() {
        localStorage.setItem('historique-calculatrice', JSON.stringify(this.historiqueCalculs));
    }
    
    chargerHistorique() {
        const historiqueSauvegarde = localStorage.getItem('historique-calculatrice');
        return historiqueSauvegarde ? JSON.parse(historiqueSauvegarde) : [];
    }
    
    initialiserTheme() {
        const themeSauvegarde = localStorage.getItem('theme-calculatrice') || 'light';
        this.definirTheme(themeSauvegarde);
    }
    
    basculerTheme() {
        const themeActuel = document.documentElement.getAttribute('data-theme') || 'light';
        const nouveauTheme = themeActuel === 'light' ? 'dark' : 'light';
        this.definirTheme(nouveauTheme);
    }
    
    definirTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        const iconeTheme = document.querySelector('.theme-icon');
        iconeTheme.textContent = theme === 'light' ? '🌙' : '☀️';
        localStorage.setItem('theme-calculatrice', theme);
    }
}

// Démarrer la calculatrice quand la page est chargée
document.addEventListener('DOMContentLoaded', () => {
    new Calculatrice();
});