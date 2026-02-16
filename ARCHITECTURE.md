# Architecture Aura-Sadaqa

## Vue d'ensemble

Aura-Sadaqa est une plateforme d'assistance territoriale utilisant Next.js 15, Gemini Flash 2.0 et Pinecone pour fournir un assistant IA adapté aux besoins caritables pendant Ramadan à Casablanca.

## Flux de Données

```
┌─────────────────────────────────────────────────────────────────┐
│                         Utilisateur                             │
└────────────────────┬────────────────────────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
        ▼                         ▼
   @chat/page.tsx         @explorer/page.tsx
   (Questions)            (Upload PDFs)
        │                         │
        └────────────┬────────────┘
                     │
    ┌────────────────┼────────────────┐
    │                │                │
    ▼                ▼                ▼
chat-action.ts   vector-action.ts   sadaqa-context
(Server Action)   (Server Action)    (State Mgmt)
    │                │
    └────────┬───────┘
             │
   ┌─────────┴─────────┐
   │                   │
   ▼                   ▼
Gemini Flash        Pinecone
(LLM + Streaming)  (Vector DB)
   │                   │
   └─────────┬─────────┘
             │
             ▼
        UI Stream
      (Real-time)
```

## Composants Clés

### 1. **Dashboard Layout** (`src/app/dashboard/layout.tsx`)
- Conteneur principal utilisant **Parallel Routes**
- Deux slots: `@chat` et `@explorer`
- Fournit le `SadaqaProvider` pour la gestion d'état globale
- Affiche le header avec le logo et l'indicateur Pulse

### 2. **@chat Slot** (`src/app/dashboard/@chat/`)
- **page.tsx**: Interface de conversation avec l'Assistant Sadaqa
  - Utilise `streamAnswer()` pour recevoir les réponses en temps réel
  - Affiche les messages avec animations Framer Motion
  - Validation des saisies avec React Hook Form + Zod
  
- **loading.tsx**: Skeleton pendant le chargement
- **error.tsx**: Gestion des erreurs

### 3. **@explorer Slot** (`src/app/dashboard/@explorer/`)
- **page.tsx**: Interface d'upload de documents PDF
  - Téléchargement et indexation de documents par quartier
  - Affiche la liste des documents indexés
  
- **loading.tsx**: Skeleton pendant l'indexation
- **error.tsx**: Gestion des erreurs

### 4. **Server Actions** (`src/actions/`)

#### `chat-action.ts`
```typescript
streamAnswer(input: ChatInput): AsyncGenerator<string>
```
- Récupère le contexte pertinent depuis Pinecone (RAG)
- Génère des embeddings pour la requête utilisateur
- Envoie le contexte + question à Gemini Flash
- Stream la réponse par chunks

#### `vector-action.ts`
```typescript
vectorizeDocuments(input: UploadInput): Promise<Result>
```
- Extrait le texte des PDFs
- Génère des embeddings avec `text-embedding-004`
- Stocke les embeddings + métadonnées dans Pinecone

### 5. **Context Global** (`src/components/context/sadaqa-context.tsx`)
```typescript
{
  selectedQuartier: string | null,
  activeDocument: { id: string; name: string } | null,
  isStreaming: boolean,
  setQuartier: (q: string | null) => void,
  setActiveDocument: (doc) => void,
  setStreaming: (v: boolean) => void,
}
```
- Synchronise le quartier/document sélectionné
- Signale l'état du streaming en temps réel

### 6. **Validations** (`src/lib/validators/form-schema.ts`)
- **chatSchema**: Message (1-2000 chars)
- **uploadSchema**: Fichiers PDF + quartier requis

## Technologies

| Couche | Technologie |
|--------|-------------|
| **Framework** | Next.js 15.1.6 |
| **Runtime** | React 19.2.3 |
| **Styling** | Tailwind CSS v4 |
| **IA/LLM** | Gemini Flash 2.0 |
| **Embeddings** | text-embedding-004 |
| **Vector DB** | Pinecone |
| **Validation** | Zod + React Hook Form |
| **Animations** | Framer Motion |
| **Langage** | TypeScript |

## Configuration Variables d'Environnement

Créez un fichier `.env.local`:

```env
# Gemini API
GEMINI_API_KEY=AIzaSy...

# Pinecone
PINECONE_API_KEY=pcsk_...
PINECONE_ENV=us-east-1
PINECONE_INDEX=ramadan-2026
```

## Thème Tailwind v4

Les couleurs sont définies dans `src/app/globals.css`:

```css
:root {
  --background: #ffffff;
  --foreground: #171717;
  --sadaqa-gold: #e7a33e;      /* Couleur des lanternes Ramadan */
  --casa-night: #0b1b3f;        /* Bleu nuit profond */
}
```

Classes disponibles:
- `bg-sadaqa-gold`, `text-sadaqa-gold`
- `bg-casa-night`, `text-casa-night`
- `bg-background`, `text-foreground`

## Respect des Conventions

✅ **kebab-case** pour tous les fichiers
- ✅ `chat-action.ts` (pas `chatAction.ts`)
- ✅ `vector-action.ts` (pas `vectorAction.ts`)
- ✅ `pulse-indicator.tsx` (pas `pulseIndicator.tsx`)
- ✅ `form-schema.ts` (pas `formSchema.ts`)

✅ **TypeScript strict** (no `any`)
✅ **Gestion propre des erreurs**
✅ **Variables d'environnement sécurisées**

## Installation & Démarrage

```bash
# Installation des dépendances
npm install

# Configuration des variables
# Créez .env.local avec GEMINI_API_KEY et PINECONE_*

# Développement
npm run dev

# Build production
npm run build
npm run start
```

Ouvrez [http://localhost:3000](http://localhost:3000)

## RAG (Retrieval-Augmented Generation)

### Flux d'ingestion
1. Utilisateur upload PDF + quartier dans `@explorer`
2. `vector-action.ts` extrait le texte
3. Génère embeddings via Gemini
4. Upsert dans Pinecone avec métadonnées (quartier, filename, timestamp)

### Flux de requête
1. Utilisateur pose une question dans `@chat`
2. `chat-action.ts` génère l'embedding de la question
3. Requête Pinecone avec filtre `quartier` (si sélectionné)
4. Récupère les 5 matches avec `score > 0.5`
5. Transmet le contexte à Gemini Flash
6. Stream la réponse "grounded" (ancrée dans les documents)

## Optimisations & Bonnes Pratiques

- **Server-Side Streaming**: Les réponses Gemini sont streamées directement sans attendre la complétion
- **Parallel Routes**: Chat et Explorer fonctionnent indépendamment
- **Validation Zod**: Aucune donnée invalide n'atteint le serveur
- **Animations Framer Motion**: Transitions douces pour l'ambiance Ramadan
- **Context Sync**: Le quartier sélectionné dans Explorer influence les réponses du Chat

## Structure des Fichiers

```
src/
├── app/
│   ├── globals.css                 # Tailwind v4 + variables thème
│   ├── layout.tsx                  # Root layout
│   ├── page.tsx                    # Home page
│   ├── api/
│   │   └── chat/route.ts           # (legacy) API endpoint
│   └── dashboard/
│       ├── layout.tsx              # Dashboard avec slots
│       ├── @chat/
│       │   ├── page.tsx            # Chat UI
│       │   ├── loading.tsx         # Skeleton
│       │   └── error.tsx           # Error boundary
│       └── @explorer/
│           ├── page.tsx            # Upload UI
│           ├── loading.tsx         # Skeleton
│           └── error.tsx           # Error boundary
├── actions/
│   ├── chat-action.ts              # Server Action: RAG + Gemini streaming
│   └── vector-action.ts            # Server Action: PDF -> Pinecone
├── components/
│   ├── pulse-indicator.tsx         # Animation Sadaqa-Pulse
│   └── context/
│       └── sadaqa-context.tsx      # State management
└── lib/
    └── validators/
        └── form-schema.ts          # Zod schemas
```

## Critères d'Évaluation

1. ✅ **Qualité RAG**: Les réponses sont-elles ancrées dans les documents?
2. ✅ **Performance Streaming**: Les réponses s'affichent par chunks sans latence?
3. ✅ **Précision Gemini**: Tone solidaire, termes Ramadan (Quffat, Iftar, Zakat) compris?
4. ✅ **Routage Parallèle**: Chat et Explorer fonctionnent-ils indépendamment?
5. ✅ **Gestion État**: Le contexte Sadaqa synchronise-t-il correctement?
6. ✅ **Validation Zod**: Aucun message vide/fichier invalide accepté?
7. ✅ **Identité Visuelle**: Utilisation correcte des variables --color-sadaqa-gold/casa-night?
8. ✅ **Conventions Code**: kebab-case, TypeScript strict, pas de `any`?
