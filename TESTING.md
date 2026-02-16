# Guide de Test - Aura-Sadaqa

## 🧪 Tests Manuels à Effectuer

### Pré-requis
- Node.js 20+ installé
- Variables d'environnement configurées (`.env.local`)
- Pinecone index `ramadan-2026` créé et **Ready**
- Gemini API key valide

---

## Test 1: Démarrage de l'Application

### Étapes
```bash
1. cd c:\Users\user\Desktop\aura-sadaqa
2. npm run dev
3. Ouvrez http://localhost:3000
```

### Attendus
- ✅ Page d'accueil s'affiche
- ✅ Bouton "Ouvrir le Dashboard" visible
- ✅ Pas d'erreur dans la console

---

## Test 2: Navigation vers Dashboard

### Étapes
1. Home page: Click **"Ouvrir le Dashboard"**
2. Attendez le chargement

### Attendus
- ✅ URL change à `/dashboard`
- ✅ Header s'affiche: "Aura‑Sadaqa" + "Ramadan 2026 – Casablanca"
- ✅ Deux slots visibles côte à côte

---

## Test 3: Upload de Document (Explorer)

### Étapes
1. Section **Explorateur de documents** (droite)
2. Input "Quartier": Entrez `Sidi Bernoussi`
3. Upload: Sélectionnez un PDF
4. Click **Indexer**

### Attendus
- ✅ Document apparaît dans "Documents indexés"
- ✅ Métadonnées (quartier) affichées

---

## Test 4: Chat avec Streaming

### Étapes
1. Section **Assistant Sadaqa** (gauche)
2. Tapez: `Combien de familles à Sidi Bernoussi?`
3. Click **Envoyer**

### Attendus
- ✅ Message utilisateur en **or** (sadaqa-gold)
- ✅ Indicateur Pulse s'anime
- ✅ Réponse s'affiche progressivement
- ✅ Réponse cite "45 familles"

---

## Test 5: Parallel Routes Independence

### Étapes
1. Chat: Posez une question longue
2. PENDANT que le streaming: Explorer: Uploadez un autre document
3. Vérifiez que les deux opèrent indépendamment

### Attendus
- ✅ Chat continue à streamer
- ✅ Explorer accepte l'upload
- ✅ Pas de conflit ou blocage

---

## Test 6: Validation Zod

### Test 6a: Message Vide
- Input: Laissez vide, click Envoyer
- Attendu: ❌ "Message requis"

### Test 6b: Fichier Non-PDF
- Upload: `.txt` au lieu de `.pdf`
- Attendu: ❌ "Seuls les PDF sont supportés"

### Test 6c: Quartier Vide
- Upload sans entrer de quartier
- Attendu: ❌ "Quartier requis"

---

## Test 7: Animations

### Étapes
1. Posez une question dans le chat
2. Regardez l'apparition des messages

### Attendus
- ✅ Messages ont une animation d'apparition fluide
- ✅ Pulse indicator pulse avec douceur
- ✅ Transitions smooth (pas de saccades)

---

## Test 8: Thème Ramadan

### Attendus
- ✅ Buttons en **or** (#e7a33e)
- ✅ Background en **bleu nuit** (#0b1b3f)
- ✅ Texte lisible sur tous les fonds
- ✅ Dark mode respecté

---

## Test 9: Performance

### Mesures à Observer
- Démarrage: < 3 secondes
- Upload document: < 2 secondes
- Première réponse chat: < 1 seconde
- Streaming: Continu sans freeze

---

## Test 10: Erreurs Attendues

### Essayez Intentionnellement
1. **Pas d'index Pinecone**: ❌ Erreur "index not found"
2. **Clé API invalide**: ❌ Erreur "authentication failed"
3. **Rate limit**: ❌ Erreur après ~50 requêtes/min

### Comportement Attendu
- Messages d'erreur clairs et bienveillants
- Pas de crash applicatif
- Suggestion de corrective actions

---

## 🎯 Checklist Finale

- [ ] Build sans erreurs: `npm run build` OK
- [ ] Dev server fonctionne: `npm run dev` OK
- [ ] Home page accessible
- [ ] Dashboard se charge
- [ ] Chat répond avec streaming
- [ ] Documents s'indexent
- [ ] Validations fonctionnent
- [ ] Animations fluides
- [ ] Couleurs correctes
- [ ] Parallel routes isolées
- [ ] Pas d'erreurs console
- [ ] Responsive design OK

---

## 📊 Résultat Attendu

```
AURA-SADAQA TEST REPORT
=======================

✅ 10/10 Tests Passed
✅ 0 Critical Errors
✅ All Features Working
✅ Performance: Excellent
✅ UX: Smooth & Responsive

Status: READY FOR DEPLOYMENT ✨
```

---

## 🚀 Déploiement Post-Test

Après tous les tests:

```bash
npm run build  # Compile sans erreur
npm run start  # Start prod server

# Ou déployer sur Vercel:
vercel deploy --prod
```

---

**Ramadan 2026 | Aura-Sadaqa | Casablanca** 🌙💛
