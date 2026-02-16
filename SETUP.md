# Guide de Configuration et Déploiement - Aura-Sadaqa

## Prérequis

- Node.js 20+
- npm ou pnpm
- Clés API:
  - **Google Gemini API** (pour LLM et embeddings)
  - **Pinecone API** (pour Vector Database)

## 1. Configuration Locale

### 1.1 Cloner et Installer

```bash
cd c:\Users\user\Desktop\aura-sadaqa
npm install
```

### 1.2 Variables d'Environnement

Créez un fichier `.env.local` à la racine:

```env
# Gemini API - Obtenir la clé depuis: https://aistudio.google.com/app/apikeys
GEMINI_API_KEY=AIzaSyAV794ku_EtRBXx_Tst0iuzivWccA5k1xY

# Pinecone - Obtenir depuis: https://console.pinecone.io
PINECONE_API_KEY=pcsk_5GkRxf_7dFhxsuQrGFqVxnmpzadaPv4QNM23MZ4sRxKGZtJHBhPoAE3zvT1NpNZPc3enAV
PINECONE_ENV=us-east-1
PINECONE_INDEX=ramadan-2026
```

### 1.3 Initialiser l'Index Pinecone

**Via Pinecone Console:**

1. Allez sur https://console.pinecone.io
2. Créez un nouvel index:
   - **Nom**: `ramadan-2026`
   - **Dimension**: `768` (pour text-embedding-004)
   - **Metric**: `cosine`
   - **Cloud Provider**: `GCP` ou `AWS`
   - **Region**: `us-east-1`

3. Attendez que l'index soit `Ready` (30 secondes environ)

## 2. Démarrage Local

```bash
# Mode développement avec hot-reload
npm run dev

# Ouvrez http://localhost:3000
```

L'application devrait afficher:
- Page d'accueil avec bouton "Ouvrir le Dashboard"
- Dashboard avec slots `@chat` et `@explorer` côte à côte

## 3. Test des Fonctionnalités

### 3.1 Test Upload & Indexation (@explorer)

1. Allez sur le Dashboard (`/dashboard`)
2. Dans la section **Explorateur de documents** (à droite):
   - Entrez un quartier: `Sidi Bernoussi`
   - Sélectionnez un PDF (téléchargez depuis `public/test-data/`)
   - Cliquez **Indexer**

**Attendus:**
- ✅ Pas d'erreur de validation
- ✅ Document apparaît dans "Documents indexés"
- ✅ Métadonnées (quartier) sont affichées

### 3.2 Test Chat & Streaming (@chat)

1. Dans la section **Assistant Sadaqa** (à gauche):
   - Posez une question: `Quels sont les besoins des familles?`
   - Cliquez **Envoyer**

**Attendus:**
- ✅ Indicateur Pulse (point or) s'anime
- ✅ Réponse s'affiche par chunks (streaming)
- ✅ Message utilisateur en **or** (sadaqa-gold)
- ✅ Réponse de l'IA en **gris sombre** (casa-night)

### 3.3 Test RAG (Retrieval-Augmented Generation)

1. Uploadez le document de test (`sidi-bernoussi-familles.md`)
2. Posez une question basée sur le contenu: `Combien de familles à Sidi Bernoussi?`

**Attendus:**
- ✅ La réponse cite des chiffres du document (45 familles)
- ✅ Pas d'hallucination (l'IA ne fait pas d'informations)

## 4. Couleurs Thème (Tailwind v4)

Les variables CSS personnalisées sont dans `src/app/globals.css`:

```css
:root {
  --background: #ffffff;       /* Blanc pour le contraste */
  --foreground: #171717;       /* Noir pour le texte */
  --sadaqa-gold: #e7a33e;      /* Or Ramadan */
  --casa-night: #0b1b3f;       /* Bleu nuit Casablanca */
}
```

**Utilisation dans les composants:**

```tsx
// Bouton or (gold)
<button className="bg-sadaqa-gold text-casa-night">Envoyer</button>

// Texte bleu nuit
<div className="text-casa-night bg-background">...</div>
```

## 5. Structure du Projet (kebab-case)

Respect strict du naming:

```
✅ src/actions/chat-action.ts
✅ src/actions/vector-action.ts
✅ src/components/pulse-indicator.tsx
✅ src/lib/validators/form-schema.ts
❌ src/actions/chatAction.ts (interdit)
```

## 6. Build & Déploiement

### 6.1 Build Local

```bash
npm run build

# Vérifier qu'aucune erreur de compilation
# Output: .next/ contient les artifacts
```

### 6.2 Déploiement sur Vercel

```bash
# 1. Créez un compte: https://vercel.com
# 2. Connectez votre repo GitHub
# 3. Vercel détecte Next.js automatiquement
# 4. Configuration d'environnement:

# Allez à Project Settings > Environment Variables
# Ajoutez:
GEMINI_API_KEY=AIzaSy...
PINECONE_API_KEY=pcsk_...
PINECONE_ENV=us-east-1
PINECONE_INDEX=ramadan-2026

# 5. Deploy!
# Vercel génère une URL: aura-sadaqa.vercel.app
```

### 6.3 Déploiement sur Netlify

```bash
# 1. Créez un account: https://app.netlify.com
# 2. Connectez votre repo
# 3. Build command: npm run build
# 4. Publish directory: .next
# 5. Environment variables: Identique à Vercel
# 6. Deploy!
```

## 7. Commandes Utiles

```bash
# Linting
npm run lint

# Mode développement
npm run dev

# Build production
npm run build

# Démarrer version production localement
npm run start
```

## 8. Troubleshooting

### Erreur: "Gemini API key not found"

```bash
# Vérifiez .env.local existe et contient GEMINI_API_KEY
cat .env.local | grep GEMINI_API_KEY

# Redémarrez le serveur dev
npm run dev
```

### Erreur: "Pinecone index ramadan-2026 not found"

```bash
# 1. Vérifiez que l'index existe: https://console.pinecone.io
# 2. Vérifiez PINECONE_INDEX dans .env.local
# 3. Attendez que l'index soit "Ready"
```

### Erreur: "No vectors in index" lors du chat

```bash
# C'est normal! L'index est vide.
# 1. Uploadez un document via @explorer
# 2. Le document sera indexé
# 3. Posez une question sur le contenu
```

### Le streaming ne fonctionne pas

```bash
# Vérifiez que:
# 1. Gemini API Key est valide
# 2. Le modèle "gemini-1.5-flash" est disponible
# 3. Pas de rate limit (limité à ~50 req/min en free tier)
```

## 9. Monitoring & Logs

```bash
# Voir les logs du serveur dev
npm run dev
# Cherchez les erreurs en console

# Voir les logs Pinecone
# Via: https://console.pinecone.io > Logs

# Voir les logs Gemini
# Via: https://aistudio.google.com/app/logs
```

## 10. Contrôle de Qualité

Avant de soumettre:

- [ ] **RAG fonctionne**: Les réponses citeent les documents
- [ ] **Streaming fluide**: Pas d'attente excessive
- [ ] **Validations Zod**: Aucun input invalide accepté
- [ ] **Animations**: Les messages apparaissent avec douceur
- [ ] **Couleurs**: Utilisation correcte sadaqa-gold et casa-night
- [ ] **Convention kebab-case**: Tous les fichiers respectent
- [ ] **TypeScript strict**: Pas de `any`
- [ ] **Variables d'env**: Aucune clé codée en dur

## 11. Ressources Additionnelles

- 📚 [Next.js Documentation](https://nextjs.org/docs)
- 🤖 [Gemini API Reference](https://ai.google.dev/gemini-api)
- 📌 [Pinecone Documentation](https://docs.pinecone.io)
- 🎨 [Tailwind CSS v4](https://tailwindcss.com)
- ⚛️ [React 19 Docs](https://react.dev)

## 12. Support

Pour toute question:
- Vérifiez d'abord `ARCHITECTURE.md`
- Consultez les logs du serveur
- Vérifiez que les clés API sont valides
- Testez en mode incognito (cache issues)
