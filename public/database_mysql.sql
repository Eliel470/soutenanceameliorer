-- HoteEase Database Export (MySQL Compatible)
-- Generated at: 2026-05-05T16:23:14.817Z

SET FOREIGN_KEY_CHECKS = 0;


-- Table: users
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nom` VARCHAR(255) NOT NULL,
  `prenom` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(255) DEFAULT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` VARCHAR(255) NOT NULL DEFAULT 'client',
  `ifu` VARCHAR(255) DEFAULT NULL,
  `kyc_doc` VARCHAR(255) DEFAULT NULL,
  `kyc_doc_recto` VARCHAR(255) DEFAULT NULL,
  `kyc_doc_verso` VARCHAR(255) DEFAULT NULL,
  `verification_status` VARCHAR(255) NOT NULL DEFAULT 'verified',
  `email_verified_at` DATETIME DEFAULT NULL,
  `remember_token` VARCHAR(255) DEFAULT NULL,
  `created_at` DATETIME DEFAULT NULL,
  `updated_at` DATETIME DEFAULT NULL,
  `image` VARCHAR(255) DEFAULT NULL,
  `images` VARCHAR(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `users` (`id`, `nom`, `prenom`, `email`, `phone`, `password`, `role`, `ifu`, `kyc_doc`, `kyc_doc_recto`, `kyc_doc_verso`, `verification_status`, `email_verified_at`, `remember_token`, `created_at`, `updated_at`, `image`, `images`) VALUES (1, 'DOSSOU', 'Bradley', 'admin01@gmail.com', NULL, '$2b$10$Go/mMpmjlOMI96/IXzK9PegZmh.KfYXXSZVVwPpyStVY0rRymYyv2', 'admin', NULL, NULL, NULL, NULL, 'verified', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `users` (`id`, `nom`, `prenom`, `email`, `phone`, `password`, `role`, `ifu`, `kyc_doc`, `kyc_doc_recto`, `kyc_doc_verso`, `verification_status`, `email_verified_at`, `remember_token`, `created_at`, `updated_at`, `image`, `images`) VALUES (2, 'Dossou', 'Elie', 'gerant@hotease.com', NULL, '$2a$10$X8pYI4N1D.E6f7I1qX8pYe.X1D.E6f7I1qX8pYe', 'gerant', NULL, NULL, NULL, NULL, 'verified', NULL, NULL, NULL, NULL, NULL, NULL);

-- Table: hotels
DROP TABLE IF EXISTS `hotels`;
CREATE TABLE `hotels` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nom` VARCHAR(255) NOT NULL,
  `adresse` TEXT NOT NULL,
  `latitude` DECIMAL(10,7) NOT NULL,
  `longitude` DECIMAL(10,7) NOT NULL,
  `image` VARCHAR(255) DEFAULT NULL,
  `description` TEXT,
  `stars` INT DEFAULT 3,
  `gerant_id` INT NOT NULL,
  `images` VARCHAR(255) DEFAULT NULL,
  `instructions_ia` VARCHAR(255) DEFAULT NULL,
  `created_at` DATETIME DEFAULT NULL,
  `updated_at` DATETIME DEFAULT NULL,
  `fedapay_account_id` INT DEFAULT NULL,
  `ville` VARCHAR(255) DEFAULT "",
  `statut` VARCHAR(255) DEFAULT "approuve"
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `hotels` (`id`, `nom`, `adresse`, `latitude`, `longitude`, `image`, `description`, `stars`, `gerant_id`, `images`, `instructions_ia`, `created_at`, `updated_at`, `fedapay_account_id`, `ville`, `statut`) VALUES (1, 'Hotel Azalaï', 'Plage de Cotonou, Bénin', 6.347, 2.433, NULL, 'Un hôtel de luxe face à l''océan Atlantique.', 5, 2, NULL, NULL, NULL, NULL, NULL, '', 'approuve');
INSERT INTO `hotels` (`id`, `nom`, `adresse`, `latitude`, `longitude`, `image`, `description`, `stars`, `gerant_id`, `images`, `instructions_ia`, `created_at`, `updated_at`, `fedapay_account_id`, `ville`, `statut`) VALUES (2, 'Novotel Orisha', 'Route de l''Aéroport, Cotonou', 6.355, 2.422, NULL, 'Confort moderne et service impeccable.', 4, 2, NULL, NULL, NULL, NULL, NULL, '', 'approuve');

-- Table: chambres
DROP TABLE IF EXISTS `chambres`;
CREATE TABLE `chambres` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `hotel_id` INT NOT NULL,
  `numero` VARCHAR(255) NOT NULL,
  `type` VARCHAR(255) NOT NULL,
  `prix` DECIMAL(10,2) NOT NULL,
  `capacite` INT NOT NULL,
  `statut` VARCHAR(255) NOT NULL DEFAULT 'libre',
  `description` TEXT,
  `image` VARCHAR(255) DEFAULT NULL,
  `images` VARCHAR(255) DEFAULT NULL,
  `created_at` DATETIME DEFAULT NULL,
  `updated_at` DATETIME DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `chambres` (`id`, `hotel_id`, `numero`, `type`, `prix`, `capacite`, `statut`, `description`, `image`, `images`, `created_at`, `updated_at`) VALUES (1, 1, '101', 'Suite Royale', 120000, 2, 'libre', 'Lit King Size, vue mer, jacuzzi privé.', NULL, NULL, NULL, NULL);
INSERT INTO `chambres` (`id`, `hotel_id`, `numero`, `type`, `prix`, `capacite`, `statut`, `description`, `image`, `images`, `created_at`, `updated_at`) VALUES (2, 1, '102', 'Chambre Deluxe', 75000, 2, 'libre', 'Confortable avec balcon et Wi-Fi haut débit.', NULL, NULL, NULL, NULL);
INSERT INTO `chambres` (`id`, `hotel_id`, `numero`, `type`, `prix`, `capacite`, `statut`, `description`, `image`, `images`, `created_at`, `updated_at`) VALUES (3, 2, 'N201', 'Chambre Business', 85000, 1, 'libre', 'Idéal pour les voyages d''affaires à Cotonou.', NULL, NULL, NULL, NULL);

-- Table: reservations
DROP TABLE IF EXISTS `reservations`;
CREATE TABLE `reservations` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `chambre_id` INT NOT NULL,
  `date_arrivee` DATE NOT NULL,
  `date_depart` DATE NOT NULL,
  `statut` VARCHAR(255) NOT NULL DEFAULT 'en_attente',
  `demande_speciale` TEXT,
  `rejection_reason` VARCHAR(255) DEFAULT NULL,
  `prix_total` DECIMAL(10,2) DEFAULT NULL,
  `nb_personnes` INT DEFAULT 1,
  `created_at` DATETIME DEFAULT NULL,
  `updated_at` DATETIME DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: avis
DROP TABLE IF EXISTS `avis`;
CREATE TABLE `avis` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `chambre_id` INT NOT NULL,
  `note` INT NOT NULL,
  `commentaire` TEXT,
  `visible` TINYINT(1) NOT NULL DEFAULT '1',
  `created_at` DATETIME DEFAULT NULL,
  `updated_at` DATETIME DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: cache
DROP TABLE IF EXISTS `cache`;
CREATE TABLE `cache` (
  `key` VARCHAR(255) NOT NULL PRIMARY KEY,
  `value` MEDIUMTEXT NOT NULL,
  `expiration` BIGINT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: cache_locks
DROP TABLE IF EXISTS `cache_locks`;
CREATE TABLE `cache_locks` (
  `key` VARCHAR(255) NOT NULL PRIMARY KEY,
  `owner` VARCHAR(255) NOT NULL,
  `expiration` BIGINT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: failed_jobs
DROP TABLE IF EXISTS `failed_jobs`;
CREATE TABLE `failed_jobs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `uuid` VARCHAR(255) NOT NULL,
  `connection` TEXT NOT NULL,
  `queue` TEXT NOT NULL,
  `payload` LONGTEXT NOT NULL,
  `exception` LONGTEXT NOT NULL,
  `failed_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: jobs
DROP TABLE IF EXISTS `jobs`;
CREATE TABLE `jobs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `queue` VARCHAR(255) NOT NULL,
  `payload` LONGTEXT NOT NULL,
  `attempts` TINYINT NOT NULL,
  `reserved_at` INT DEFAULT NULL,
  `available_at` INT NOT NULL,
  `created_at` INT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: job_batches
DROP TABLE IF EXISTS `job_batches`;
CREATE TABLE `job_batches` (
  `id` INT AUTO_INCREMENT NOT NULL PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `total_jobs` INT NOT NULL,
  `pending_jobs` INT NOT NULL,
  `failed_jobs` INT NOT NULL,
  `failed_job_ids` LONGTEXT NOT NULL,
  `options` MEDIUMTEXT,
  `cancelled_at` INT DEFAULT NULL,
  `created_at` INT NOT NULL,
  `finished_at` INT DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: messages
DROP TABLE IF EXISTS `messages`;
CREATE TABLE `messages` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `sender_id` INT NOT NULL,
  `receiver_id` INT NOT NULL,
  `hotel_id` INT NOT NULL,
  `content` TEXT NOT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT '0',
  `created_at` DATETIME DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: migrations
DROP TABLE IF EXISTS `migrations`;
CREATE TABLE `migrations` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `migration` VARCHAR(255) NOT NULL,
  `batch` INT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: options
DROP TABLE IF EXISTS `options`;
CREATE TABLE `options` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nom` VARCHAR(255) NOT NULL,
  `prix` DECIMAL(10,2) NOT NULL,
  `created_at` DATETIME DEFAULT NULL,
  `updated_at` DATETIME DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: paiements
DROP TABLE IF EXISTS `paiements`;
CREATE TABLE `paiements` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `reservation_id` INT NOT NULL,
  `montant` DECIMAL(10,2) NOT NULL,
  `methode` VARCHAR(255) NOT NULL DEFAULT 'cash',
  `statut` VARCHAR(255) NOT NULL DEFAULT 'en_attente',
  `transaction_id` INT DEFAULT NULL,
  `provider` VARCHAR(255) DEFAULT 'fedapay',
  `created_at` DATETIME DEFAULT NULL,
  `updated_at` DATETIME DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: password_reset_tokens
DROP TABLE IF EXISTS `password_reset_tokens`;
CREATE TABLE `password_reset_tokens` (
  `email` VARCHAR(255) NOT NULL PRIMARY KEY,
  `token` VARCHAR(255) NOT NULL,
  `created_at` DATETIME DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: reservation_option
DROP TABLE IF EXISTS `reservation_option`;
CREATE TABLE `reservation_option` (
  `reservation_id` INT AUTO_INCREMENT NOT NULL PRIMARY KEY,
  `option_id` INT NOT NULL,
  `quantite` INT NOT NULL DEFAULT '1',
  `created_at` DATETIME DEFAULT NULL,
  `updated_at` DATETIME DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: notifications
DROP TABLE IF EXISTS `notifications`;
CREATE TABLE `notifications` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `message` TEXT NOT NULL,
  `type` VARCHAR(255) NOT NULL DEFAULT 'info',
  `is_read` TINYINT(1) NOT NULL DEFAULT '0',
  `created_at` DATETIME DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: favoris
DROP TABLE IF EXISTS `favoris`;
CREATE TABLE `favoris` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `hotel_id` INT NOT NULL,
  `created_at` DATETIME DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: tarifs_speciaux
DROP TABLE IF EXISTS `tarifs_speciaux`;
CREATE TABLE `tarifs_speciaux` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `chambre_id` INT NOT NULL,
  `date_debut` DATE NOT NULL,
  `date_fin` DATE NOT NULL,
  `prix_nuit` DECIMAL(10,2) NOT NULL,
  `priorite` INT DEFAULT 1,
  `created_at` DATETIME DEFAULT NULL,
  `updated_at` DATETIME DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: reviews
DROP TABLE IF EXISTS `reviews`;
CREATE TABLE `reviews` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `reservation_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `hotel_id` INT NOT NULL,
  `rating` INT NOT NULL,
  `comment` TEXT,
  `reponse_gerant` TEXT,
  `created_at` DATETIME DEFAULT NULL,
  `updated_at` DATETIME DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: sessions
DROP TABLE IF EXISTS `sessions`;
CREATE TABLE `sessions` (
  `id` INT AUTO_INCREMENT NOT NULL PRIMARY KEY,
  `user_id` INT DEFAULT NULL,
  `ip_address` VARCHAR(255) DEFAULT NULL,
  `user_agent` TEXT,
  `payload` LONGTEXT NOT NULL,
  `last_activity` INT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Table: settings
DROP TABLE IF EXISTS `settings`;
CREATE TABLE `settings` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `key` VARCHAR(255) NOT NULL,
  `value` TEXT NOT NULL,
  `description` TEXT,
  `created_at` DATETIME DEFAULT NULL,
  `updated_at` DATETIME DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `settings` (`id`, `key`, `value`, `description`, `created_at`, `updated_at`) VALUES (1, 'commission_rate', '0.15', 'Taux de commission plateforme (0.15 = 15%)', NULL, NULL);
INSERT INTO `settings` (`id`, `key`, `value`, `description`, `created_at`, `updated_at`) VALUES (2, 'platform_name', 'GuestHouse', 'Nom officiel de la plateforme', NULL, NULL);
INSERT INTO `settings` (`id`, `key`, `value`, `description`, `created_at`, `updated_at`) VALUES (3, 'contact_email', 'contact@guesthouse.bj', 'Email de support', NULL, NULL);

SET FOREIGN_KEY_CHECKS = 1;
