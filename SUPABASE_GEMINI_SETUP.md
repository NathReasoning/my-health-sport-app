# Guide rapide — Activer Spark IA Cloud (Supabase + Gemini Flash)

Ce guide te permet de connecter **Spark IA** à la vraie API **Google Gemini Flash** en **0 €** pour démarrer, sans jamais mettre ta clé API dans l’app Android.

## 1. Créer ta clé Gemini (gratuit)
1. Va sur **Google AI Studio** : https://aistudio.google.com/apikey
2. Clique sur **Create API key** et copie la clé (`AIza...`).

## 2. Créer ton projet Supabase (gratuit)
1. Va sur https://supabase.com/dashboard → **New project**.
2. Choisis un nom (`my-health-sport`), un mot de passe fort et la région la plus proche (ex: `eu-west-1`).
3. Dans **SQL Editor**, colle et exécute le contenu de [`supabase/schema.sql`](supabase/schema.sql) *(crée les tables de quota IA et de sauvegarde cloud sécurisées par RLS)*.

## 3. Déployer la fonction serveur `spark-ai`
Dans ton terminal (une fois `supabase` CLI installé et connecté) :

```bash
supabase login
supabase link --project-ref <TON_PROJECT_REF>
supabase secrets set GEMINI_API_KEY="AIza..."
supabase secrets set GEMINI_MODEL="gemini-3.5-flash-lite"
supabase functions deploy spark-ai
```

L’URL publique de ta fonction ressemblera à :
```
https://<TON_PROJECT_REF>.supabase.co/functions/v1/spark-ai
```

## 4. Connecter dans My Health Sport
1. Ouvre l’app → **Moi → Réglages → Spark IA Cloud**.
2. Colle ton **URL de fonction** (`https://.../functions/v1/spark-ai`).
3. *(Optionnel)* Colle ta clé publique **anon** Supabase ou ton token Auth si tu actives les quotas JWT.
4. Clique sur **Tester la connexion** → le badge de Spark IA passe de **`Local`** à **`Cloud`** ✨

Si l’utilisateur est hors-ligne ou sans URL configurée, **Spark IA continue de fonctionner à 100 % en local** (12 actions préfaites + double validation + autocomplétion).

## 5. Activer la voix off **Studio IA (Gemini 3.8)** — V4.5
Aucune nouvelle fonction ni nouvelle clé à créer ! Il suffit de :
1. Copier le contenu mis à jour de [`supabase/functions/spark-ai/index.ts`](supabase/functions/spark-ai/index.ts).
2. Aller dans **Supabase → Edge Functions → `spark-ai`** → coller et cliquer sur **Deploy**.

La voix s’adapte automatiquement à la personnalité de Spark (`Sympa` → `Puck`, `Strict` → `Fenrir`, `Drôle` → `Aoede`) avec cache en mémoire et repli hors-ligne automatique sur la voix système.

## 6. Recommandation intelligente **Smart Pick 2.0** — V4.6
Toujours dans la **même** fonction `spark-ai` (`mode: "pick"`) :
- Un seul appel Gemini par jour (mis en cache local selon `date + lieu + récup + objectif`).
- Vérifie strictement que la séance renvoyée existe dans tes séances *Maison* ou *Salle*.
- Repli instantané (0 ms) sur le moteur de scoring local multi-critères hors-ligne.

## 7. Auth anonyme silencieuse (Quotas réels par utilisateur) — V5.1
Pour que chaque utilisateur ait automatiquement un `user_id` unique (sans écran de connexion) et que les **3 essais IA gratuits** + quotas **Pro** soient verrouillés côté serveur :
1. Dans **Supabase → Authentication → Sign In / Providers** → active **`Allow anonymous sign-ins`** → **Save**.
2. Quand tu seras prêt pour le lancement Play Store, ajoute le secret **`SPARK_ENFORCE_AUTH=true`** dans **Edge Functions → Secrets** pour refuser toute requête sans session valide.



