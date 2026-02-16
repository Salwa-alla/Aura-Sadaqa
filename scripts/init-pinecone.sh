#!/bin/bash
# Script d'initialisation Pinecone pour Aura-Sadaqa

# ⚠️ NOTE: Ce script est un guide. Exécutez les commandes manuellement ou via la Pinecone Console.

echo "🎯 Initialisation Index Pinecone pour Aura-Sadaqa"
echo "=================================================="

# 1. Créer un index (via Pinecone Console ou API)
echo "✅ Créez un index nommé: ramadan-2026"
echo "   - Dimension: 768 (pour text-embedding-004)"
echo "   - Metric: cosine"
echo "   - Cloud: GCP us-east1-c (ou votre région)"

# 2. Métadonnées à indexer
echo ""
echo "✅ Métadonnées pour les vecteurs:"
cat << 'EOF'
{
  "filename": "string",       // Nom du document
  "quartier": "string",       // Quartier de Casablanca
  "type_besoin": "string",    // "quffat" | "iftar" | "zakat" | "general"
  "text": "string",           // Contenu du document (pour RAG)
  "timestamp": "string"       // ISO 8601
}
EOF

# 3. Exemple de vecteur
echo ""
echo "✅ Structure d'un vecteur indexé:"
cat << 'EOF'
{
  "id": "1706812800000-familles.pdf",
  "values": [0.123, 0.456, ..., 0.789],  // 768 dimensions
  "metadata": {
    "filename": "familles.pdf",
    "quartier": "Sidi Bernoussi",
    "type_besoin": "quffat",
    "text": "Liste des 45 familles nécessiteuses de Sidi Bernoussi...",
    "timestamp": "2026-02-02T14:00:00Z"
  }
}
EOF

echo ""
echo "✅ Configuration .env.local:"
cat << 'EOF'
GEMINI_API_KEY=AIzaSy...
PINECONE_API_KEY=pcsk_...
PINECONE_ENV=us-east-1
PINECONE_INDEX=ramadan-2026
EOF

echo ""
echo "🚀 Prêt! Démarrez l'application avec: npm run dev"
