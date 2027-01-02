# My Health Sport — Kit Bêta Fermée (14 jours) & Mode Développeur Illimité

Ce guide regroupe tout ce qu’il faut pour mener une **bêta fermée de 14 jours** avec 5 à 10 testeurs réels **et** tester librement en tant que développeur (sans aucune limite, 100 % sécurisé côté serveur).

---

## 1. Votre compte Développeur Illimité (100 % côté serveur, zéro faille)

Aucun mot de passe caché ni bouton dev n’existe dans l’application publique. Tout passe par Supabase :

### Étape A — Mettre à jour le schéma SQL (une seule fois)
1. Ouvrez **Supabase Dashboard → SQL Editor**.
2. Collez et exécutez le contenu complet de [`supabase/schema.sql`](supabase/schema.sql) (idempotent, sans perte de données).
3. Vérifiez que votre Edge Function `spark-ai` contient bien la dernière version de [`supabase/functions/spark-ai/index.ts`](supabase/functions/spark-ai/index.ts).

### Étape B — Activer votre compte en illimité (`plan = 'dev'`)
1. Dans l’app **My Health Sport**, allez dans **Moi → Profil → Compte** et connectez-vous avec **votre propre adresse e-mail**.
2. Exécutez cette requête dans **Supabase → SQL Editor** (remplacez par votre e-mail) :

```sql
insert into public.user_plans (user_id, plan, trial_used, updated_at)
select id, 'dev', 0, now()
from auth.users
where lower(email) = lower('votre.email@exemple.com')
on conflict (user_id)
do update set plan = 'dev', updated_at = now();
```

3. Relancez l’app : elle détecte automatiquement votre statut (`Pro` débloqué dans l’interface + **zéro limite quotidienne** sur Spark IA, Studio IA et Séance du jour côté serveur).

---

## 2. Gérer vos testeurs bêta dans Supabase

### Passer un testeur bêta en Pro (à J+5)
Demandez au testeur de créer son compte e-mail dans **Moi → Profil → Compte**, puis exécutez :

```sql
insert into public.user_plans (user_id, plan, trial_used, updated_at)
select id, 'pro', 0, now()
from auth.users
where lower(email) = lower('testeur@exemple.com')
on conflict (user_id)
do update set plan = 'pro', updated_at = now();
```

### Repasser un compte en Gratuit (ou réinitialiser ses 3 essais)
```sql
update public.user_plans
set plan = 'free', trial_used = 0, updated_at = now()
where user_id = (select id from auth.users where lower(email) = lower('testeur@exemple.com'));
```

### Tableau de bord rapide de la bêta
```sql
select
  u.email,
  coalesce(p.plan, 'free') as plan,
  coalesce(p.trial_used, 0) as free_trials,
  coalesce(sum(s.count), 0) as total_pro_calls,
  max(s.day) as last_active_day
from auth.users u
left join public.user_plans p on p.user_id = u.id
left join public.spark_usage s on s.user_id = u.id
where u.email is not null
group by u.email, p.plan, p.trial_used
order by last_active_day desc nulls last;
```

---

## 3. Protocole Bêta sur 14 jours (5 à 10 testeurs)

### Profil idéal du groupe
- **2 à 3 débutants** qui s’entraînent à la maison sans matériel.
- **2 à 3 intermédiaires** (maison avec haltères ou salle).
- **1 à 2 profils exigeants / habitués** à d’autres apps fitness.
- Téléphones Android variés (écrans compacts + grands écrans).

### Planning en 2 temps
| Période | Accès | Ce que vous observez |
|---|---|---|
| **Jours 1 à 4** | **Tous en Gratuit** | Clarté de l’inscription (3 étapes), pertinence du programme proposé, facilité du lecteur de séance, impact des **3 messages Spark IA offerts**, réaction face à l’écran Pro. |
| **Jours 5 à 14** | **4–5 testeurs passés en Pro** + **3–4 testeurs restent en Gratuit** | Valeur réelle du Pro (Spark IA + mémoire, Voix Studio IA, Mode Pro, chronos, sauvegarde Cloud) + rétention naturelle des utilisateurs gratuits sur 2 semaines. |

---

## 4. Message d’invitation WhatsApp (prêt à copier)

> Salut ! Je prépare le lancement de **My Health Sport**, mon app de sport & santé (100 % hors-ligne, sans pub, programmes maison & salle, anatomie animée, suivi de récupération et coach IA).
>
> Je lance une **bêta privée de 14 jours** avec 8 personnes avant la sortie officielle.
> - **Jours 1 à 4** : tu testes la version gratuite normalement (2 ou 3 séances dans la semaine suffisent).
> - **Jour 5** : j’offre l’accès **Pro complet** à ceux qui participent pour tout tester.
> - Pour me remonter un bug ou une idée : dans l’app, **Moi → Autre → Donner un avis / Signaler un bug** → **Partager** directement ici sur WhatsApp.
>
> Tu es partant(e) ? Je t’envoie le fichier APK + le lien web ! 💪🔥

---

## 5. Questions courtes à envoyer aux testeurs

### Check-in J+3 (2 minutes par WhatsApp)
1. L’inscription (3 étapes) et le choix du programme étaient-ils clairs ?
2. Avez-vous réussi à lancer et terminer au moins 1 séance sans bloquer ?
3. Y a-t-il un écran qui vous a paru confus, trop chargé ou lent sur votre téléphone ?
4. Qu’avez-vous pensé de la voix pendant la séance et des animations d’exercices ?

### Bilan J+14 (avant décision Play Store)
1. Quelle fonctionnalité avez-vous le plus utilisée ?
2. Quelle fonctionnalité ne vous a servi à rien ou vous a manqué ?
3. Si l’app sortait demain, la garderiez-vous installée sur votre téléphone ?
4. *(Pour le groupe Pro)* Seriez-vous prêt(e) à payer pour la version Pro, et à quel prix mensuel ?
5. Note globale sur 10 — et la **1 chose** à corriger en priorité ?

---

## 6. Critères Go / No-Go avant Google Play Store

- [ ] **0 crash bloquant** remonté sur les 14 jours.
- [ ] **Au moins 70 %** des testeurs ont complété **≥ 3 séances** en 2 semaines.
- [ ] **Note moyenne ≥ 8/10** sur l’expérience globale.
- [ ] Tous les bugs visuels sur petits écrans Android corrigés.
- [ ] Sécurité production activée avant lancement public : `SPARK_ENFORCE_AUTH=true` dans Supabase Edge Functions + vérification serveur des abonnements Google Play Billing.
