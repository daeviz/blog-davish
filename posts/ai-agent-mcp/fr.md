---
title: "Les agents IA lisent vos serveurs à travers Davish (MCP), et comment un disque est passé de 89 % à 75 %"
description: "Davish 1.18 permet à Claude Code, Codex et Cursor de consulter vos serveurs par MCP, en lecture seule. Comment l’activer, ce qu’un agent peut voir, et une séance qui a révélé 8,5 Go de cache de build Docker bloqué."
date: 2026-12-24
author: "Dang Tran"
github: 87340193
draft: false
cover: ./cover-fr.jpg
coverAlt: "Les agents IA lisent vos serveurs ; le disque de davi-server à 89 % avant et 75 % après"
---

Davish 1.18 a une nouvelle page dans les Réglages : **Agents IA (MCP)**. Activez-la, cochez des serveurs, et l’agent que vous utilisez déjà (Claude Code, Codex, Cursor…) peut les consulter à travers Davish. Il peut regarder, mais ne peut rien modifier.

Le jour de la sortie, je l’ai ajouté à Claude Code, puis j’ai demandé à l’agent de vérifier un VPS dont le disque était plein à 89 %. À la fin, il était à 75 %. Cet article raconte les deux : ce que fait la fonction, et comment s’est passée cette séance.

> Les noms de serveurs dans cet article et ses images (`davi-server`, `davish-api`, `NAS`) sont inventés. Les chiffres sont réels.

## Ce que fait MCP dans Davish

MCP est une façon commune, pour un agent IA, d’appeler des outils extérieurs. Ici, l’outil est le Davish ouvert sur votre ordinateur : l’agent demande, Davish lit le serveur par la connexion SSH qu’il a déjà, et répond.

![Schéma : l’agent IA appelle Davish par MCP ; Davish lit davi-server et davish-api, qui sont cochés, et pas NAS, qui ne l’est pas](./how-it-works-fr.svg)

L’agent dispose de 11 outils, tous en lecture seule :

- **La machine :** la liste des serveurs, une vue d’ensemble (processeur, mémoire, swap, charge), les processus, les disques.
- **Les services :** les conteneurs et leurs journaux, les services systemd et leur journal.
- **Le reste :** les sites nginx, les ports ouverts, cron.

Les limites sont prévues d’origine :

- **Désactivé par défaut.** Vous l’activez et cochez chaque serveur vous-même.
- Le serveur doit être **connecté**, et Davish **déverrouillé**.
- Aucun outil n’exécute de commande arbitraire, n’écrit, ne lit de fichier ni n’utilise sudo.
- Chaque commande déclenchée par un agent figure dans le **Journal des commandes**.
- Davish ne contacte aucun fournisseur d’IA et n’ouvre aucun port réseau.

Un point à garder en tête : ce que renvoient les outils part chez le fournisseur d’IA de votre agent. Les journaux et les lignes de commande des processus peuvent contenir des mots de passe ou des jetons : ne cochez que les serveurs pour lesquels cela vous convient.

## L’activer en une minute

1. Ouvrez **Réglages → Agents IA (MCP)** et activez **Autoriser les agents IA sur cet ordinateur**.
2. Cochez les serveurs qu’un agent peut lire.
3. Copiez le texte de configuration pour votre agent.

![Les réglages Agents IA (MCP) de Davish, avec davi-server et davish-api cochés et NAS non coché](./settings-mcp-fr.jpg)

Pour Claude Code, c’est une seule ligne qui commence par `claude mcp add davish` : cliquez sur **Copier** et collez-la dans un terminal.

Deux choses m’ont piégé :

- Cette commande ne vaut que pour **le dossier où vous êtes**. Pour l’avoir dans tous vos projets, ajoutez `-s user` juste après `add`.
- Les outils se chargent dans une **nouvelle session**. Rouvrez Claude Code après l’ajout.

## Le nettoyage du disque

Soyons clairs d’abord : je venais de l’ajouter et n’avais pas ouvert de nouvelle session, donc l’agent **n’utilisait pas encore les outils MCP de Davish**. Il a exécuté des commandes par l’accès SSH déjà présent sur mon ordinateur. Plus bas, je compare les étapes que MCP peut couvrir.

![La conversation en bref : question sur le disque, doute sur la réponse, cache bloqué trouvé, 75 % après le nettoyage](./chat-fr.jpg)

*La conversation est abrégée et traduite du vietnamien, et les noms des serveurs ont été changés.*

### La première réponse était fausse

`davi-server` a un disque de 58 Go, utilisé à 89 %, avec 6,5 Go libres. L’agent a trouvé quelques vieux fichiers qui auraient fait gagner quelques pour cent au mieux, et a conclu qu’il n’y avait presque rien à nettoyer dans Docker : `docker system df` affichait 8 Go de cache de build, dont 0 o récupérable.

Cela ne me paraissait pas juste. La machine tournait autour de 70 % auparavant, la base de données n’avait pas pu grossir aussi vite, et les sauvegardes partent toutes vers un NAS. Je le lui ai dit tel quel.

### La deuxième recherche a trouvé

Le serveur avait déjà un script qui note l’utilisation du disque toutes les 5 heures. L’agent a reconstitué l’historique à partir de son journal :

![Utilisation du disque du 25 novembre au 24 décembre : de 73 % à 81 % début décembre, un pic à 94 % le 17 décembre, 90 % le 24 décembre, et 75 % après le nettoyage](./disk-timeline-fr.svg)

Puis il a comparé chaque couche Docker aux images et aux conteneurs existants. **31 dossiers, soit 8,5 Go, n’appartenaient à aucun d’eux.** C’était du cache de build issu d’étapes `npm ci` et `apt-get install`, créé entre le 27 novembre et le 23 décembre, ce qui correspond aux hausses du graphique.

![Sur 21,6 Go de couches Docker : images 12,1 Go, cache de build bloqué 8,5 Go, conteneurs 1,0 Go](./docker-layers-fr.svg)

Docker marquait toujours ce cache comme utilisé, si bien que le script de nettoyage lançait `prune` encore et encore en libérant 0 %. Nous n’avons pas prouvé pourquoi il était bloqué. La cause probable : des builds qui ont échoué ou ont été annulés en cours de route.

### La correction

L’agent a expliqué la solution et son risque, et a attendu mon accord avant de l’exécuter :

1. `systemctl restart docker`
2. `docker builder prune -af`

Le résultat : **de 89 % à 75 %, avec 16 Go libres.** Les 18 conteneurs ont tourné sans interruption, car l’option `live-restore` de Docker était déjà activée. Sans elle, redémarrer Docker arrête vos conteneurs ; vérifiez donc d’abord :

`docker info -f '{{.LiveRestoreEnabled}}'`

L’agent a ensuite corrigé aussi le script de surveillance : s’il reste plus de 1 Go de cache de build après un nettoyage, il envoie un avertissement au lieu d’annoncer discrètement qu’il a libéré 0 %.

## Les étapes que MCP peut couvrir

Ensuite, j’ai fait appeler les outils MCP de Davish sur ce même serveur, et j’ai comparé :

| Étape | Par le MCP de Davish |
|---|---|
| À quel point le disque est plein | Oui |
| Quels conteneurs tournent | Oui |
| Quels scripts sont planifiés | Oui, depuis cron |
| Depuis quand Docker tourne | Oui, depuis le service |
| Quels dossiers sont lourds, la taille du cache Docker | Pas encore, il faut SSH |
| Lire le fichier journal du script | Non, MCP ne lit pas de fichiers |
| Redémarrer Docker, vider le cache, modifier le script | Non, et c’est voulu |

Je trouve que la limite est au bon endroit. « Le serveur va bien ? » est une question de tous les jours, et un agent peut maintenant y répondre sans avoir le pouvoir d’y exécuter des commandes. Supprimer et redémarrer doivent toujours passer par un autre chemin, avec l’accord d’une personne.

## Ce que j’en retiens

- **Ne vous arrêtez pas à la première réponse.** Un agent lit vite les chiffres, mais c’est vous qui savez que le disque était à 70 %.
- **Un prune à 0 o ne veut pas dire qu’il n’y a rien à nettoyer.** Si le cache de build est gros et que rien n’est récupérable, pensez à un cache bloqué.
- **Notez l’utilisation du disque dans la durée.** Sans ce journal, il aurait été difficile de savoir quand la hausse a commencé.

Il vous faut Davish 1.18 ou plus récent, à télécharger sur [davish.app](https://davish.app/). Si vous aimeriez que MCP lise autre chose, comme l’espace utilisé par Docker, laissez un commentaire ci-dessous.
