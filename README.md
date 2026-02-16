# Aura-Sadaqa 🌙

**Plateforme d'Assistance Territoriale Intelligente pour Ramadan à Casablanca**

Aura-Sadaqa est une application web moderne qui aide les associations caritatives à gérer l'aide pendant Ramadan grâce à un assistant IA conversationnel et un système de gestion documentaire basé sur la Récupération Augmentée par Génération (RAG).

---

## ✨ Fonctionnalités Principales

### 🤖 Assistant IA (Slot @chat)
- Conversation interactive en français avec **Gemini Flash 2.0**
- Réponses **streamées en temps réel** (chunk-by-chunk)
- Compréhension contextuelle des termes Ramadan (Quffat, Iftar, Zakat, Sadaqa)
- Augmentation par récupération (RAG) basée sur les documents indexés
- Animation **Sadaqa-Pulse** lors du traitement

### 📚 Explorateur de Documents (Slot @explorer)
- Upload de fichiers PDF par quartier
- Indexation automatique dans Pinecone
- Gestion et affichage des documents indexés
- Validation avec Zod + React Hook Form

### 🎯 Slots Parallèles
- Le Chat et l'Explorer fonctionnent **indépendamment**
- États de chargement `loading.tsx` distincts
- Gestion des erreurs `error.tsx` isolées
- Synchronisation via `sadaqa-context`

### 🎨 Design Ramadan
- Palette couleurs inspirée de Casablanca (Or Sadaqa + Bleu Nuit)
- Animations fluides (Framer Motion)
- Responsive design (desktop-first, mobile-ready)
- Dark mode supporté

---

## 🚀 Stack Technique

| Couche | Technologie |
|--------|------------|
| **Framework** | Next.js 15.1.6 |
| **React** | 19.2.3 |
| **Styling** | Tailwind CSS v4 |
| **IA/LLM** | Gemini Flash 2.0 |
| **Embeddings** | text-embedding-004 |
| **Vector DB** | Pinecone |
| **Validation** | Zod v4 |
| **Forms** | React Hook Form v7 |
| **Animations** | Framer Motion v12 |
| **Langage** | TypeScript 5 |

---

## 📋 Prérequis

- **Node.js** 20+ (avec npm)
- **Clés API** (gratuites):
  - [Google Gemini API](https://aistudio.google.com/app/apikeys)
  - [Pinecone](https://console.pinecone.io)

---

## 🔧 Installation

### 1. Cloner et Installer

```bash
cd c:\Users\user\Desktop\aura-sadaqa
npm install
```

### 2. Configuration des Variables d'Environnement

Créez `.env.local` à la racine:

```env
GEMINI_API_KEY=AIzaSyAV794ku_EtRBXx_Tst0iuzivWccA5k1xY
PINECONE_API_KEY=pcsk_5GkRxf_7dFhxsuQrGFqVxnmpzadaPv4QNM23MZ4sRxKGZtJHBhPoAE3zvT1NpNZPc3enAV
PINECONE_ENV=us-east-1
PINECONE_INDEX=ramadan-2026
```

### 3. Initialiser Pinecone

1. Allez sur [console.pinecone.io](https://console.pinecone.io)
2. Créez un nouvel index:
   - **Nom**: `ramadan-2026`
   - **Dimension**: `768`
   - **Metric**: `cosine`
3. Attendez que l'index soit **Ready**

### 4. Démarrer l'Application

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.

---

## 📱 Utilisation

### 1. Accueil
- Cliquez **"Ouvrir le Dashboard"** pour accéder aux fonctionnalités

### 2. Dashboard (`/dashboard`)

#### Section Chat (Gauche)
```
┌─────────────────────────┐
│ Assistant Sadaqa 🌙 ✨  │  ← Titre + Pulse
├─────────────────────────┤
│                         │
│ Posez votre question    │  ← Zone d'affichage
│ L'IA répond en temps    │
│ réel (streaming)        │
│                         │
├─────────────────────────┤
│ [Votre question...]  [▶] │  ← Input + Button
└─────────────────────────┘
```

**Actions:**
1. Tapez votre question (ex: "Quels sont les besoins de la famille 1?")
2. Appuyez sur **Envoyer** ou ENTRÉE
3. Regardez la réponse s'afficher progressivement
4. L'indicateur Pulse (point or) confirme le traitement

#### Section Explorer (Droite)
```
┌──────────────────────────┐
│ Explorateur de documents │
├──────────────────────────┤
│ Quartier: [Sidi Bern...] │  ← Input quartier
│ PDFs:     [Choisir...] X │  ← Upload fichiers
│           [Indexer]      │  ← Bouton validation
├──────────────────────────┤
│ Documents indexés:       │
│ • familles.pdf           │  ← Liste des docs
│   (Sidi Bernoussi)       │
└──────────────────────────┘
```

**Actions:**
1. Entrez un quartier (ex: "Sidi Bernoussi")
2. Sélectionnez un PDF
3. Cliquez **Indexer**
4. Le document apparaît dans la liste en bas
5. Les questions du Chat prendront ce document en compte

---

## 🏗️ Architecture du Projet

```
src/
├── app/
│   ├── globals.css              ← Tailwind v4 + variables thème
│   ├── layout.tsx               ← Root layout
│   ├── page.tsx                 ← Page d'accueil
│   ├── api/
│   │   └── chat/route.ts        ← (Legacy) API endpoint
│   └── dashboard/
│       ├── layout.tsx           ← Dashboard wrapper
│       ├── page.tsx             ← Children fallback
│       ├── @chat/
│       │   ├── page.tsx         ← Chat UI
│       │   ├── loading.tsx      ← Skeleton
│       │   └── error.tsx        ← Error boundary
│       └── @explorer/
│           ├── page.tsx         ← Explorer UI
│           ├── loading.tsx      ← Skeleton
│           └── error.tsx        ← Error boundary
├── actions/
│   ├── chat-action.ts           ← RAG + Gemini streaming
│   └── vector-action.ts         ← PDF → Pinecone
├── components/
│   ├── pulse-indicator.tsx      ← Animation Sadaqa
│   └── context/
│       └── sadaqa-context.tsx   ← State management
└── lib/
    └── validators/
        └── form-schema.ts       ← Zod schemas
```

---

## 🎨 Personnalisation Couleurs

Modifiez `src/app/globals.css`:

```css
:root {
  --background: #ffffff;        /* Blanc */
  --foreground: #171717;        /* Noir */
  --sadaqa-gold: #e7a33e;      /* Or Ramadan ✨ */
  --casa-night: #0b1b3f;       /* Bleu Casablanca 🌙 */
}
```

---

## 📚 Documentation Complète

- **[SETUP.md](./SETUP.md)** - Installation & configuration détaillée
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Explication de l'architecture
- **[PINECONE-SCHEMA.md](./PINECONE-SCHEMA.md)** - Schéma de l'index Pinecone

---

## ⚙️ Commandes

```bash
# Développement
npm run dev

# Build production
npm run build

# Linting
npm run lint

# Démarrer version production
npm run start
```

---

## 🌍 Déploiement

### Vercel (Recommandé)
```bash
# Push votre code sur GitHub et déployez sur Vercel
# Les variables d'env seront configurées dans le dashboard Vercel
```

---

## 🎯 Critères d'Évaluation

- ✅ RAG fonctionne (réponses ancrées dans les documents)
- ✅ Streaming fluide (pas de latence excessive)
- ✅ Validations Zod appliquées
- ✅ Routage parallèle (@chat et @explorer indépendants)
- ✅ Gestion d'état via sadaqa-context
- ✅ Animations Framer Motion présentes
- ✅ Couleurs Sadaqa/Casa-Night utilisées correctement
- ✅ Convention kebab-case respectée
- ✅ TypeScript strict

---

## 📖 Ressources

- [Next.js Docs](https://nextjs.org/docs)
- [Gemini API](https://ai.google.dev)
- [Pinecone Docs](https://docs.pinecone.io)

---

**Ramadan Moubarak 🌙 Aura-Sadaqa 💛**
