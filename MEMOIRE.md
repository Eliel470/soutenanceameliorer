# Chapitre 3 : Conception de l’application

## Introduction partielle
Ce chapitre expose la phase de conception technique et fonctionnelle de la plateforme "HôteEase". Cette étape est cruciale car elle permet de traduire les besoins utilisateurs identifiés en une structure logicielle cohérente, garantissant ainsi la pérennité et l'évolutivité du système.

## I. Architecture générale du système
Le système repose sur une architecture moderne de type "Client-Serveur", optimisée par l'utilisation de technologies Full-Stack.

- **Architecture Applicative** : Nous avons opté pour le patron de conception découplé, où le "Front-end" est développé avec React pour une interface utilisateur réactive (Single Page Application), et le "Back-end" est assuré par Node.js avec le framework Express. Cette séparation permet une gestion fluide des données via une API REST sécurisée.
- **Organisation du projet** : Le projet est structuré par couches distinctes : les composants UI pour la présentation, les services pour la logique de communication, et les contrôleurs côté serveur pour le traitement métier et l'accès aux données.
- **Fonctionnement global** : L'utilisateur interagit avec l'interface, qui émet des requêtes HTTP vers le serveur. Ce dernier traite les demandes, interroge la base de données et retourne les informations au format JSON pour une mise à jour dynamique de l’affichage sans rechargement de page.

## II. Modélisation du système
La persistance des données est assurée par un système de gestion de base de données relationnelle (SGBDR), dont la modélisation favorise l'intégrité référentielle.

- **Structure de la base de données** : Le schéma est optimisé pour gérer les relations complexes entre les acteurs et les ressources de la plateforme.
- **Entités principales** :
    - **Utilisateurs (Users)** : Gère l'identité, les rôles (client, gérant, administrateur) et le statut de vérification.
    - **Hôtels** : Regroupe les informations descriptives, la localisation (coordonnées GPS), les étoiles et les instructions spécifiques pour l'IA.
    - **Chambres (Rooms)** : Détaille les caractéristiques techniques, le prix et la disponibilité.
    - **Réservations** : Enregistre les transactions, les dates et lie l'utilisateur à une chambre spécifique.
- **Relations** : Un gérant peut posséder plusieurs hôtels (1:N), chaque hôtel contient plusieurs chambres (1:N), et chaque chambre peut faire l'objet de multiples réservations au fil du temps (1:N).

## III. Conception fonctionnelle
L'application s'articule autour de modules fonctionnels autonomes et interopérables.

- **Authentification et Autorisation** : Un module robuste garantissant que chaque utilisateur accède aux fonctionnalités correspondant à son rôle via des jetons sécurisés.
- **Gestion des Établissements** : Un espace dédié aux gérants pour la configuration complète de leurs hôtels, de l'importation des images à la définition des chambres.
- **Module de Réservation et Paiement** : Intégration d'un flux transactionnel permettant la sélection de chambres, le calcul des coûts et la validation via la passerelle de paiement FedaPay.
- **Assistance par Intelligence Artificielle** : Un module innovant traitant les requêtes en langage naturel des utilisateurs pour faciliter la recherche d'hôtels et fournir une assistance personnalisée.

## Conclusion partielle
La conception ainsi définie offre une fondation technique solide. L'exploitation d'une architecture modulaire et d'un modèle de données relationnel cohérent assure une transition fluide vers la phase de réalisation technique.

---

# Chapitre 4 : Réalisation (Présentation des interfaces de l'application)

## Introduction partielle
La phase de réalisation concrétise les spécifications techniques par le développement des interfaces et l'implémentation des algorithmes. Ce chapitre présente le rendu final de l'application et les procédures de validation effectuées.

## I. Présentation des interfaces utilisateur
L'ergonomie de HôteEase a été pensée pour offrir une expérience utilisateur (UX) épurée et intuitive.

- **Page d’accueil** : Elle présente une barre de recherche hybride intégrant l'IA, ainsi qu'une mise en avant des établissements les plus prisés du Bénin.
- **Module d’inscription et de connexion** : Des formulaires sécurisés permettant une distinction claire entre les parcours clients et gérants dès l'adhésion.
- **Interface de gestion (Dashboard Gérant)** : Un tableau de bord complet offrant une vue d'ensemble sur l'occupation des chambres, les revenus générés et les statistiques de réservations, permettant une administration efficace du patrimoine hôtelier.
- **Interface de réservation** : Un tunnel de conversion optimisé affichant les détails de la chambre, le récapitulatif tarifaire et les options de paiement sécurisées.

## II. Description du fonctionnement
Le système guide l'utilisateur à travers des flux logiques et sécurisés.

- **Parcours utilisateur type** : Un nouvel utilisateur s'inscrit en choisissant son profil. Une fois authentifié, il peut explorer les hôtels via la recherche IA ou une recherche multicritères classique. Après avoir sélectionné une chambre, il procède au paiement via FedaPay. Le gérant reçoit alors une notification et voit la réservation apparaître sur son tableau de bord.
- **Actions principales** : Les actions telles que l'ajout d'un hôtel ou la modification d'un statut de réservation sont traitées de manière asynchrone côté serveur pour garantir une fluidité totale de l'interface utilisateur.

## III. Tests et validation
Pour garantir la robustesse du système, une batterie de tests a été déployée.

- **Tests fonctionnels** : Vérification exhaustive des scénarios de réservation (cas nominaux et limites), de la gestion des erreurs lors du paiement et de la pertinence des réponses fournies par l'IA de recherche.
- **Résultats obtenus** : Les tests ont confirmé que les données sont correctement synchronisées entre le frontend et le backend, avec une gestion efficace de la concurrence lors des réservations simultanées.
- **Fiabilité du système** : L'utilisation de technologies éprouvées et de protocoles de sécurité standards (validation de données, transactions SQL) assure un haut niveau de confiance pour les utilisateurs finaux.

## Conclusion partielle
La réalisation de HôteEase démontre qu'il est possible d'allier complexité technique et simplicité d'usage. L'application répond aux exigences de performance et d'ergonomie fixées lors de la conception.

---

# Conclusion Générale

Le projet HôteEase a permis de concevoir et de réaliser une solution numérique innovante pour le secteur hôtelier au Bénin. En intégrant l'intelligence artificielle au cœur de la recherche d'établissements, nous avons apporté une valeur ajoutée significative tant pour les voyageurs que pour les professionnels de l'hôtellerie.

- **Bilan du projet** : Sur le plan technique, l'utilisation d'une stack moderne (React / Node.js) a prouvé son efficacité pour gérer des flux de données en temps réel. Le respect rigoureux du plan de conception a permis d'aboutir à un produit à la fois fonctionnel et esthétiquement abouti.
- **Apports du projet** : Ce travail a permis de consolider des compétences avancées en développement full-stack, en intégration de services tiers (FedaPay, APIs d'IA) et en modélisation de systèmes d'information complexes.
- **Limites éventuelles** : La plateforme, bien que complète, dépend fortement de la connectivité internet des utilisateurs pour l'assistance par IA, ce qui peut poser des défis dans certaines zones à faible couverture.
- **Perspectives d’amélioration** : L'ajout de fonctionnalités de géolocalisation en temps réel sur carte interactive et le développement d'une application mobile hybride constituent les prochaines étapes possibles pour accroître l'accessibilité du service.
