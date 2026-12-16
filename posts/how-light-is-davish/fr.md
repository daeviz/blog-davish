---
title: Davish est-il léger ? Nous l’avons mesuré
description: Taille du téléchargement, temps de démarrage, mémoire et fréquence d’images de Davish 1.15, mesurés en vrai SSH avec jusqu’à douze applications ouvertes.
date: 2026-12-02
author: Dang Tran
github: 87340193
draft: false
---

Davish dessine un bureau entier pour vos serveurs : une barre de menus avec des mesures en direct, un Dock, et des fenêtres pour le Terminal, les Fichiers, le Moniteur, Docker et plus encore, le tout en SSH, sans rien installer sur le serveur. Reste une question légitime : combien cela coûte-t-il sur votre propre machine ? Nous l’avons donc mesuré.

![Davish connecté à un serveur de test en SSH, avec Docker ouvert et des mesures en direct dans la barre de menus](./connected.jpg)

## En bref

- **Moins de 20 Mo à télécharger** : 8 Mo pour Linux (`.deb`), 9,6 Mo pour Windows, 18,9 Mo pour macOS (un seul build pour Intel et Apple Silicon).
- **Environ un quart de seconde** entre le lancement et le premier écran sur un Mac.
- **Environ 155 Mo de mémoire** au repos, **moins de 400 Mo avec douze applications ouvertes**.
- **60 images par seconde** en faisant défiler une longue liste ou en déplaçant une fenêtre, sans image perdue, dans les trois apparences.
- **Aucune hausse de la mémoire** sur 22 minutes avec quatre applications ouvertes.

## Comment nous avons mesuré

- **Machine :** Apple M5 Pro avec 24 Go de RAM, macOS 26.5, écran 60 Hz. Davish 1.15 compilé depuis `main`.
- **Serveur :** un serveur Ubuntu jetable avec systemd et OpenSSH dans Docker, sur le même Mac, joint en vrai SSH. Jamais un serveur de production.
- **Sans clic :** chaque essai lance Davish avec un profil neuf qui contient déjà le serveur, sa clé d’hôte et une disposition de fenêtres enregistrée ; il se connecte et rouvre ses fenêtres tout seul. Les essais restent ainsi identiques.
- **La mémoire** est ce que le Moniteur d’activité appelle Mémoire (l’empreinte physique) de Davish **plus** les processus WebKit que macOS lance pour lui : la page, le GPU et le réseau. Ne compter que le processus de l’application donnerait de meilleurs chiffres, et des chiffres faux.
- **Le CPU** est un pourcentage d’un cœur, sur 10 secondes (60 secondes au repos).
- Chaque chiffre est la **médiane de trois essais**.

## Mémoire et CPU

| Ce qui est ouvert | Mémoire | CPU, un cœur |
|---|---|---|
| Davish, pas encore de serveur | 154 Mo | 0,2 % |
| Connecté à un serveur | 202 Mo | 3 % |
| Cinq onglets de Terminal, chacun après 10 000 lignes de sortie | 352 Mo | 4,6 % |
| Terminal, Moniteur, Fichiers et Docker | 358 Mo | 6 % |
| Douze applications à la fois | 395 Mo | 4 % |
| Quatre applications, Davish masqué (⌘H) | 396 Mo | 1,9 % |

![Mémoire selon ce qui est ouvert : le processus de Davish reste autour de 40 à 55 Mo, le reste est WebKit](./memory-en.svg)

Le processus de Davish lui-même, écrit en Go, en représente 40 à 56 Mo. Le reste est le moteur WebKit que macOS utilise pour dessiner l’interface. Son seul processus GPU varie entre environ 40 et 125 Mo selon ce qui est à l’écran, ce qui explique l’essentiel de l’écart entre les mesures.

Un onglet de Terminal avec 10 000 lignes d’historique ajoute 20 à 25 Mo.

![Cinq onglets de Terminal, chacun après avoir affiché 10 000 lignes](./five-tabs.jpg)

Une fois connecté, Davish lit le CPU, la mémoire, le disque et le réseau du serveur toutes les deux secondes pour la barre de menus et le Moniteur. Ce sont les 3 à 6 % d’un cœur. Masqué, il ralentit à toutes les 30 secondes, ce qui suffit encore pour les alertes.

## Vitesse

Davish a affiché son premier écran en **environ 250 ms** à chaque essai, connecté ou non. Sur une machine de test Windows, il a fallu environ 0,9 seconde, et environ 6 secondes la toute première fois, le temps que Windows prépare son moteur WebView2.

Nous avons aussi chronométré chaque image pendant que Davish faisait défiler une longue liste et déplaçait une fenêtre, dans chacune de ses trois apparences (Belle, Équilibrée et Légère), avec et sans widgets ni image en fond d’écran. Chaque combinaison a tenu **60 images par seconde** : 16,7 ms par image en moyenne, 95 % sous 19 ms, aucune au-delà de 25 ms.

## Dans la durée

Une application qui tourne longtemps et grignote peu à peu la mémoire est pire qu’une application qui démarre gourmande. Avec le Terminal, le Moniteur, les Fichiers et Docker ouverts pendant 22 minutes, le processus de Davish est resté stable entre 41 et 43 Mo, et la mémoire de la page a monté et descendu en dents de scie, comme le veut un ramasse-miettes normal, sans grimper.

![Mémoire sur 22 minutes : le processus de Davish reste stable, la page monte et descend, rien ne grimpe](./long-run-en.svg)

## Ce que nous n’avons pas encore mesuré

- **Linux et Windows sur du vrai matériel.** Nos chiffres Linux et Windows viennent de machines de CI sans GPU, ce qui les rend moins bons que sur de vrais ordinateurs. Sous Linux en particulier, dessiner sans GPU coûte cher : sans GPU pour aider, les graphiques en direct peuvent occuper la majeure partie d’un cœur. C’est aussi ce qui arrive sur certaines configurations NVIDIA, où Davish désactive le GPU par stabilité, et c’est le premier point sur lequel nous travaillons.
- **Les machines plus lentes.** Un M5 Pro est rapide. Si vous utilisez Davish sur un ordinateur portable plus ancien, vos chiffres nous intéressent.
- **Beaucoup de serveurs à la fois.**

Le dépôt de Davish contient les scripts qui mesurent le temps de démarrage, la mémoire et la fréquence d’images (`scripts/bench.sh` et le workflow `perf`), et nous les relancerons avant les versions. Si quelque chose vous semble lent sur votre machine, [ouvrez une issue](https://github.com/2hjaito/davish/issues) en précisant votre matériel et ce que vous faisiez.
