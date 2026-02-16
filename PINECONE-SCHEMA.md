# Schéma de l'Index Pinecone - Aura-Sadaqa

## Configuration de l'Index

```json
{
  "name": "ramadan-2026",
  "dimension": 768,
  "metric": "cosine",
  "spec": {
    "serverless": {
      "cloud": "gcp",
      "region": "us-east-1"
    }
  }
}
```

### Explications:
- **name**: `ramadan-2026` - Identifiant unique
- **dimension**: `768` - Taille des vecteurs (text-embedding-004)
- **metric**: `cosine` - Distance pour les recherches sémantiques
- **region**: `us-east-1` - Pour la latence optimale (Casablanca -> GCP US-East)

---

## Structure des Métadonnées

Chaque vecteur upserted contient:

```typescript
interface VectorMetadata {
  // Identifiants
  filename: string;        // "familles.pdf"
  document_id: string;     // UUID ou hash du document
  
  // Localisation
  quartier: string;        // "Sidi Bernoussi", "Mers Sultan", etc.
  region?: string;         // "Casablanca" (optionnel)
  
  // Classification
  type_besoin: string;     // "quffat" | "iftar" | "zakat" | "general" | "volunteer"
  category?: string;       // Pour future extensibilité
  
  // Contenu RAG
  text: string;            // Contenu du segment (pour RAG)
  text_preview?: string;   // Aperçu court (optionnel)
  
  // Métadonnées temporelles
  timestamp: string;       // ISO 8601: "2026-02-02T14:32:45Z"
  uploaded_by?: string;    // Email ou ID utilisateur (optionnel)
  
  // Pagination (optionnel)
  page_number?: number;
  chunk_index?: number;    // Si le document est chunké
}
```

---

## Exemples de Vecteurs Indexés

### Exemple 1: Document de Listes de Familles

```typescript
{
  id: "1706812800000-sidi-bernoussi-familles",
  values: [
    0.123, 0.456, 0.789, ..., // 768 dimensions (float32)
  ],
  metadata: {
    filename: "sidi-bernoussi-familles.pdf",
    document_id: "doc_abc123",
    quartier: "Sidi Bernoussi",
    region: "Casablanca",
    type_besoin: "quffat",
    text: "Liste des familles nécessiteuses de Sidi Bernoussi. Famille 1: 8 personnes (4 enfants). Père au chômage depuis 18 mois. Besoins: Quffat complète, produits laitiers.",
    text_preview: "45 familles nécessiteuses à Sidi Bernoussi",
    timestamp: "2026-02-02T14:32:45Z",
    uploaded_by: "user@ahlam.org",
    page_number: 1,
    chunk_index: 0
  }
}
```

### Exemple 2: Document d'Inventaire Quffat

```typescript
{
  id: "1706813200000-quffat-inventory",
  values: [/* 768 dimensions */],
  metadata: {
    filename: "quffat-inventory-2026.pdf",
    document_id: "doc_def456",
    quartier: "Sidi Bernoussi",
    region: "Casablanca",
    type_besoin: "quffat",
    text: "Inventaire des dons reçus pour Ramadan 2026. Riz: 500kg. Sucre: 300kg. Huile: 200L. Lait: 150L. Dattes: 400kg (d'Ajdir). Œufs: 1000 unités.",
    text_preview: "Inventaire complet Quffat Sidi Bernoussi",
    timestamp: "2026-02-02T15:00:00Z",
    uploaded_by: "coordinator@ahlam.org"
  }
}
```

### Exemple 3: Document de Zakat Al-Fitr

```typescript
{
  id: "1706813600000-zakat-guide",
  values: [/* 768 dimensions */],
  metadata: {
    filename: "guide-zakat-2026.pdf",
    document_id: "doc_ghi789",
    quartier: "Casablanca",  // Pas limité à un quartier
    type_besoin: "zakat",
    text: "Guide Zakat Al-Fitr Ramadan 2026. Montant par personne: 40 MAD. Collecte estimée: 18,000 MAD pour 45 familles x 10 personnes. Destination: 50% familles, 30% orphelinats, 20% étudiants.",
    text_preview: "Montant et distribution Zakat Al-Fitr",
    timestamp: "2026-02-02T16:00:00Z",
    uploaded_by: "admin@ahlam.org"
  }
}
```

---

## Filtrage par Métadonnées

### Filtre par Quartier

```typescript
// Rechercher SEULEMENT dans Sidi Bernoussi
const filter = {
  quartier: { $eq: "Sidi Bernoussi" }
};

const results = await index.query({
  vector: queryVector,
  topK: 5,
  includeMetadata: true,
  filter
});
```

### Filtre par Type de Besoin

```typescript
// Rechercher SEULEMENT les documents "quffat"
const filter = {
  type_besoin: { $eq: "quffat" }
};

const results = await index.query({
  vector: queryVector,
  topK: 5,
  includeMetadata: true,
  filter
});
```

### Filtre Combiné

```typescript
// Rechercher dans Sidi Bernoussi ET type "quffat"
const filter = {
  $and: [
    { quartier: { $eq: "Sidi Bernoussi" } },
    { type_besoin: { $eq: "quffat" } }
  ]
};

const results = await index.query({
  vector: queryVector,
  topK: 5,
  includeMetadata: true,
  filter
});
```

---

## Requêtes Typiques (RAG)

### Q1: "Quels sont les besoins des familles à Sidi Bernoussi?"

```typescript
// Embedding généré pour la question
const queryVector = await generateEmbedding("Quels sont les besoins des familles à Sidi Bernoussi?");

// Filtre sur le quartier
const filter = { quartier: { $eq: "Sidi Bernoussi" } };

// Récupération
const results = await index.query({
  vector: queryVector,
  topK: 5,
  includeMetadata: true,
  filter
});

// Résultats attendus:
// - Document "sidi-bernoussi-familles.pdf" (score: 0.92)
// - Document "quffat-inventory-2026.pdf" (score: 0.87)
```

### Q2: "Quel est le montant de la Zakat Al-Fitr?"

```typescript
// Pas de filtre quartier (question générale)
const queryVector = await generateEmbedding("Quel est le montant de la Zakat Al-Fitr?");

const results = await index.query({
  vector: queryVector,
  topK: 5,
  includeMetadata: true
});

// Résultats attendus:
// - Document "guide-zakat-2026.pdf" (score: 0.95)
```

---

## Stratégie de Chunking (Optionnel)

Si les documents sont très longs, divisez-les en chunks:

```typescript
// Exemple: Document de 10 pages -> 10 chunks (1 par page)
const chunks = [
  { chunk_index: 0, text: "Page 1 du document..." },
  { chunk_index: 1, text: "Page 2 du document..." },
  // ...
  { chunk_index: 9, text: "Page 10 du document..." }
];

for (const chunk of chunks) {
  const embedding = await generateEmbedding(chunk.text);
  
  await index.upsert([
    {
      id: `${documentId}-chunk-${chunk.chunk_index}`,
      values: embedding,
      metadata: {
        ...documentMetadata,
        chunk_index: chunk.chunk_index,
        text: chunk.text
      }
    }
  ]);
}
```

**Avantages:**
- ✅ Meilleure granularité pour la recherche
- ✅ Contexte plus pertinent pour Gemini
- ✅ Gestion des documents très longs

---

## Maintenance & Monitoring

### Voir les Statistiques de l'Index

```bash
# Via Pinecone CLI
pinecone index describe ramadan-2026

# Output:
# {
#   "name": "ramadan-2026",
#   "metric": "cosine",
#   "dimension": 768,
#   "host": "ramadan-2026-xxxxx.pinecone.io",
#   "status": {
#     "ready": true,
#     "state": "Ready"
#   },
#   "usage": {
#     "index_size": 1024,
#     "vector_count": 42
#   }
# }
```

### Effacer l'Index (Réinitialisation)

```typescript
// ⚠️ Attention: Cette opération est irréversible!
await index.deleteAll();

// Ou supprimer par quartier
await index.deleteMany({
  filter: {
    quartier: { $eq: "Sidi Bernoussi" }
  }
});
```

---

## Performance & Optimisation

| Opération | Temps | Notes |
|-----------|-------|-------|
| Query (5 vecteurs) | ~100ms | Latence Pinecone |
| Upsert (1 vecteur) | ~50ms | Écriture unitaire |
| Upsert batch (100) | ~500ms | Plus efficace |
| Embedding (text-embedding-004) | ~200ms | API Gemini |

**Recommandations:**
- Batch les upserts (utiliser `upsert([...])` avec array)
- Filtrer par métadonnées pour réduire topK
- Cache les embeddings fréquentes
- Monitorer la latence via `time` dans Pinecone Dashboard

---

## Sauvegardes & Exports

### Exporter l'Index Complet

```typescript
// Via Pinecone SDK
const allVectors = await index.query({
  vector: new Array(768).fill(0),
  topK: 1000,  // Augmentez si > 1000 vecteurs
  includeMetadata: true,
  includeValues: true
});

// Sauvegarder en JSON
const backup = JSON.stringify(allVectors, null, 2);
```

---

## Checklist Déploiement

- [ ] Index `ramadan-2026` créé sur Pinecone
- [ ] Variables d'env configurées (PINECONE_API_KEY, PINECONE_INDEX)
- [ ] Au moins 1 document uploadé et indexé
- [ ] Requête de test effectuée (vérifier le score)
- [ ] Filtering par quartier testé
- [ ] Latence acceptable (~100-300ms)
- [ ] Métadonnées complètes (timestamp, quartier, type)
