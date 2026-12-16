---
title: "La synchronisation dans Davish : facultative, chiffrée de bout en bout, et davish.app a désormais son propre serveur"
description: "La synchronisation garde les mêmes serveurs, réglages et commandes enregistrées sur tous vos ordinateurs. Elle est entièrement facultative, le serveur ne peut pas lire ce qu’il stocke, et voici comment elle reste sûre."
date: 2026-12-16
author: "Dang Tran"
github: 87340193
draft: false
cover: ./cover-fr.jpg
coverAlt: "Deux ordinateurs reliés par un cadenas : synchronisation entre vos ordinateurs, chiffrée de bout en bout"
---

Davish est **local-first** depuis le début : chaque serveur, chaque réglage et chaque commande enregistrée se trouve sur votre ordinateur, et l’application est complète sans aucun compte. Cela ne change pas.

Ce qui est nouveau : si vous utilisez Davish sur plusieurs ordinateurs, vous pouvez désormais garder **les mêmes serveurs, les mêmes réglages et les mêmes commandes enregistrées** sur tous, sans exporter un fichier pour le recopier ailleurs. C’est la synchronisation. Cet article explique ce qu’elle fait, ce qu’elle ne fait pas, et pourquoi le serveur de Davish ne peut pas lire vos données.

## La synchronisation est facultative

D’abord, soyons clairs :

- **Pas besoin de compte pour utiliser Davish.** Si vous ne vous connectez jamais, rien ne change : l’application n’envoie aucune requête au serveur de synchronisation et ne lit rien dans le trousseau pour la synchronisation.
- **Un compte sert seulement à garder vos ordinateurs identiques.** Il ne débloque aucune fonction et n’est pas nécessaire pour se connecter à un serveur.
- **Un interrupteur désactive toutes les fonctions de compte** dans l’application.
- Pour emporter votre configuration sur un autre ordinateur sans compte, **Fichier → Exporter la configuration vers un fichier chiffré…** (un fichier `.davish`) est toujours là, comme avant.

![La page de connexion de davish.app, qui précise que le compte est facultatif](./sign-in-fr.jpg)

## Ce qui se synchronise, et ce qui ne se synchronise jamais

**Se synchronise**, élément par élément, jamais des fichiers entiers :

- **Les serveurs** : nom, adresse, utilisateur, groupe, étiquettes, hôtes de rebond, commande de proxy.
- **Certains réglages d’apparence**, selon une liste autorisée. Un réglage que personne n’a classé « se synchronise » ne va nulle part.
- **Les commandes enregistrées.**

**Ne quitte jamais votre ordinateur :**

- Les mots de passe, les phrases secrètes des clés SSH, les clés privées. Un serveur qui se connecte par mot de passe le redemande sur le nouvel ordinateur.
- Les empreintes des clés d’hôte. Une clé d’hôte qui change est toujours un avertissement rouge ; des données synchronisées ne sont jamais prises comme la preuve qu’une clé est la bonne.
- Les réglages qui protègent l’application : le verrouillage, la demande sudo, les mises à jour.

Et ce qui arrive d’un autre ordinateur n’est pas accepté aveuglément non plus :

- **Une commande enregistrée arrivée par synchronisation ne s’exécute jamais seule**, seulement quand vous appuyez sur exécuter.
- **Une commande de proxy arrivée par synchronisation demande votre confirmation** à la première connexion, comme lors d’un import.
- **Les suppressions sont limitées** : une synchronisation ne peut pas tout effacer, les copies remplacées sont conservées, et l’annulation est possible.
- L’application vous montre **exactement ce qu’elle va envoyer** avant de le faire.

## Sécurité : le serveur ne garde que des blocs qu’il ne peut pas lire

La synchronisation est **chiffrée de bout en bout** : vos données sont verrouillées sur votre ordinateur avant d’être envoyées, et ne s’ouvrent que sur vos ordinateurs.

- **La phrase secrète de synchronisation n’est pas votre mot de passe de connexion.** Le mot de passe sert à entrer dans le compte, et se réinitialise par e-mail. La phrase secrète ouvre vos données, et **n’est jamais envoyée au serveur**.
- **Secret Key** : la première fois que vous activez la synchronisation, l’application crée une clé aléatoire de 128 bits et la garde dans le trousseau de chaque ordinateur ; elle n’est jamais envoyée au serveur non plus. La clé qui ouvre vos données exige **la phrase secrète et la Secret Key à la fois** (Argon2id, puis HKDF). Ainsi, même quelqu’un qui détient une copie de la base du serveur ne peut pas deviner tranquillement votre phrase secrète : il lui faudrait aussi deviner 128 bits aléatoires.
- **Chaque élément est chiffré séparément** avec XChaCha20-Poly1305. Le type de l’élément, le nom d’hôte et chaque champ sont dans la partie chiffrée. Le serveur ne voit qu’un identifiant aléatoire, une taille (arrondie par paliers pour en dire peu), un numéro de version et des horodatages.
- **Pas de modification en douce.** Un élément modifié, ou déplacé vers un autre identifiant, une autre version ou un autre compte, ne s’ouvre pas, et l’application l’ignore au lieu d’écraser vos données.
- **Pas d’échange de clé.** Chaque ordinateur retient la clé qu’il a vérifiée. Si le serveur, ou quelqu’un qui a pris le compte, présente une autre clé sans preuve signée par l’ancienne, tous les ordinateurs liés arrêtent la synchronisation et n’écrivent ni n’envoient rien.

Deux choses à garder en lieu sûr, imprimées ou hors ligne, figurent dans l’**Emergency Kit** affiché une seule fois à l’activation : la **Secret Key** et la **clé de récupération**.

> Si vous perdez à la fois la phrase secrète et la clé de récupération, Davish **ne peut pas récupérer** vos données synchronisées. C’est le prix d’un serveur qui ne lit rien. Vos données d’origine restent sur vos ordinateurs.

Quelques protections de plus côté compte :

- **Quand un nouvel ordinateur se connecte, vos autres ordinateurs sont prévenus**, et il apparaît dans la liste des appareils. Si vous ne le reconnaissez pas, déconnectez-le depuis un autre ordinateur, puis changez les clés pour qu’il ne puisse rien lire de ce qui sera écrit ensuite.
- **La validation en deux étapes** avec une application d’authentification (Google Authenticator, 1Password, Authy…) pour se connecter sur le web. Pas de SMS, pas de codes par e-mail. Vous recevez 10 codes de récupération, chacun utilisable une fois.
- Un ordinateur volé garde ce qu’il a déjà téléchargé. Changer les clés ne protège que ce qui est écrit **après**. L’application le dit, et ne promet rien de plus.

## davish.app a désormais son propre serveur

Pour rendre la synchronisation possible, davish.app n’est plus seulement un site statique. Derrière, il y a `api.davish.app`, un serveur à lui qui fait tourner PostgreSQL, sauvegardé chaque jour. Ce qui y tourne :

- **Les comptes** : inscription par e-mail, ou continuer avec GitHub. Les mots de passe sont hachés avec Argon2id. Validation en deux étapes, liste des appareils, téléchargement des données du compte, et suppression du compte.
- **Un profil public**, si vous le souhaitez : `davish.app/u/<nom>`, avec une photo, quelques lignes sur vous et vos liens. Privé par défaut. Un profil public ne montre jamais votre e-mail, vos appareils ni rien de synchronisé.

![Un profil public sur davish.app](./profile-fr.jpg)

- **Les commentaires** sous chaque article de blog, chaque version du journal des modifications et chaque page de documentation : un niveau de réponses, modifier, supprimer, signaler. Un commentaire signalé par trois comptes est masqué en attendant d’être examiné.

![Les commentaires sous un article de blog](./comments-fr.jpg)

- **Un blog écrit sur GitHub** : tout le monde peut écrire un article pour ce blog, directement dans une issue de [daeviz/blog-davish](https://github.com/daeviz/blog-davish), en glissant les images comme d’habitude. Un article est relu avant d’être publié, et s’affiche sur le profil de son auteur.

Ce que le serveur sait de vous : votre e-mail, le nombre de vos appareils et leurs noms, combien d’éléments vous synchronisez et quand. Il ne connaît le contenu d’aucun serveur, réglage ou commande. Les journaux ne gardent ni corps de requête, ni jetons, ni mots de passe, ni adresses IP complètes.

## Quand pourrez-vous l’utiliser

Le cœur de la synchronisation est terminé et en test avant son ouverture. Il arrive dans la prochaine bêta, sous **Réglages → Compte** : connectez-vous, confirmez dans le navigateur où vous êtes déjà connecté à davish.app, choisissez une phrase secrète, gardez l’Emergency Kit, et c’est tout. Vous n’avez rien à exporter, à supprimer ni à « recommencer » : les données déjà sur votre ordinateur restent telles quelles.

Une question, ou quelque chose qui vous semble faux dans cette conception ? Laissez un commentaire ci-dessous.
