-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: artalley
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `artalley`
--

/*!40000 DROP DATABASE IF EXISTS `artalley`*/;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `artalley` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `artalley`;

--
-- Table structure for table `accounts`
--

DROP TABLE IF EXISTS `accounts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `accounts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `accounts`
--

LOCK TABLES `accounts` WRITE;
/*!40000 ALTER TABLE `accounts` DISABLE KEYS */;
INSERT INTO `accounts` VALUES (1,'admin@artalley.local','d834c9d382dadff22799071bcd990ba4:ed9b24705ade8302e4cc4fc123fd466706a2324889110d1ee2c5a0e46aa17556e5bb2e1340773ee8e2713fc77c58be36b5866f16d90ae08d8a42b0afa6b17457','2026-11-16 02:41:17'),(2,'customer@artalley.local','d834c9d382dadff22799071bcd990ba4:ed9b24705ade8302e4cc4fc123fd466706a2324889110d1ee2c5a0e46aa17556e5bb2e1340773ee8e2713fc77c58be36b5866f16d90ae08d8a42b0afa6b17457','2026-11-16 02:41:17'),(3,'mali@artalley.local','d834c9d382dadff22799071bcd990ba4:ed9b24705ade8302e4cc4fc123fd466706a2324889110d1ee2c5a0e46aa17556e5bb2e1340773ee8e2713fc77c58be36b5866f16d90ae08d8a42b0afa6b17457','2026-11-16 02:41:17'),(4,'kai@artalley.local','d834c9d382dadff22799071bcd990ba4:ed9b24705ade8302e4cc4fc123fd466706a2324889110d1ee2c5a0e46aa17556e5bb2e1340773ee8e2713fc77c58be36b5866f16d90ae08d8a42b0afa6b17457','2026-11-16 02:41:17'),(5,'nina@artalley.local','d834c9d382dadff22799071bcd990ba4:ed9b24705ade8302e4cc4fc123fd466706a2324889110d1ee2c5a0e46aa17556e5bb2e1340773ee8e2713fc77c58be36b5866f16d90ae08d8a42b0afa6b17457','2026-11-16 02:41:17'),(6,'ton@artalley.local','d834c9d382dadff22799071bcd990ba4:ed9b24705ade8302e4cc4fc123fd466706a2324889110d1ee2c5a0e46aa17556e5bb2e1340773ee8e2713fc77c58be36b5866f16d90ae08d8a42b0afa6b17457','2026-11-16 02:41:17'),(7,'ploy@artalley.local','d834c9d382dadff22799071bcd990ba4:ed9b24705ade8302e4cc4fc123fd466706a2324889110d1ee2c5a0e46aa17556e5bb2e1340773ee8e2713fc77c58be36b5866f16d90ae08d8a42b0afa6b17457','2026-11-16 02:41:17'),(8,'arthit@artalley.local','d834c9d382dadff22799071bcd990ba4:ed9b24705ade8302e4cc4fc123fd466706a2324889110d1ee2c5a0e46aa17556e5bb2e1340773ee8e2713fc77c58be36b5866f16d90ae08d8a42b0afa6b17457','2026-11-16 02:41:17'),(20,'buyer1@artalley.local','d834c9d382dadff22799071bcd990ba4:ed9b24705ade8302e4cc4fc123fd466706a2324889110d1ee2c5a0e46aa17556e5bb2e1340773ee8e2713fc77c58be36b5866f16d90ae08d8a42b0afa6b17457','2026-11-16 02:41:17'),(21,'buyer2@artalley.local','d834c9d382dadff22799071bcd990ba4:ed9b24705ade8302e4cc4fc123fd466706a2324889110d1ee2c5a0e46aa17556e5bb2e1340773ee8e2713fc77c58be36b5866f16d90ae08d8a42b0afa6b17457','2026-11-16 02:41:17'),(22,'buyer3@artalley.local','d834c9d382dadff22799071bcd990ba4:ed9b24705ade8302e4cc4fc123fd466706a2324889110d1ee2c5a0e46aa17556e5bb2e1340773ee8e2713fc77c58be36b5866f16d90ae08d8a42b0afa6b17457','2026-11-16 02:41:17'),(23,'buyer4@artalley.local','d834c9d382dadff22799071bcd990ba4:ed9b24705ade8302e4cc4fc123fd466706a2324889110d1ee2c5a0e46aa17556e5bb2e1340773ee8e2713fc77c58be36b5866f16d90ae08d8a42b0afa6b17457','2026-11-16 02:41:17'),(24,'buyer5@artalley.local','d834c9d382dadff22799071bcd990ba4:ed9b24705ade8302e4cc4fc123fd466706a2324889110d1ee2c5a0e46aa17556e5bb2e1340773ee8e2713fc77c58be36b5866f16d90ae08d8a42b0afa6b17457','2026-11-16 02:41:17'),(25,'buyer6@artalley.local','d834c9d382dadff22799071bcd990ba4:ed9b24705ade8302e4cc4fc123fd466706a2324889110d1ee2c5a0e46aa17556e5bb2e1340773ee8e2713fc77c58be36b5866f16d90ae08d8a42b0afa6b17457','2026-11-16 02:41:17'),(26,'buyer7@artalley.local','d834c9d382dadff22799071bcd990ba4:ed9b24705ade8302e4cc4fc123fd466706a2324889110d1ee2c5a0e46aa17556e5bb2e1340773ee8e2713fc77c58be36b5866f16d90ae08d8a42b0afa6b17457','2026-11-16 02:41:17'),(27,'buyer8@artalley.local','d834c9d382dadff22799071bcd990ba4:ed9b24705ade8302e4cc4fc123fd466706a2324889110d1ee2c5a0e46aa17556e5bb2e1340773ee8e2713fc77c58be36b5866f16d90ae08d8a42b0afa6b17457','2026-11-16 02:41:17'),(28,'buyer9@artalley.local','d834c9d382dadff22799071bcd990ba4:ed9b24705ade8302e4cc4fc123fd466706a2324889110d1ee2c5a0e46aa17556e5bb2e1340773ee8e2713fc77c58be36b5866f16d90ae08d8a42b0afa6b17457','2026-11-16 02:41:17'),(29,'buyer10@artalley.local','d834c9d382dadff22799071bcd990ba4:ed9b24705ade8302e4cc4fc123fd466706a2324889110d1ee2c5a0e46aa17556e5bb2e1340773ee8e2713fc77c58be36b5866f16d90ae08d8a42b0afa6b17457','2026-11-16 02:41:17'),(30,'nana@artalley.loca','c9b2b6ee51bae6c4313c7c60900abb67:a2df6e47e8914e21b67f550beb3a61fa8fb6947e714efda83e251376460e7005926f59c8b4912a348de59cbe8dfa38715e6b68e9ff1c0792d9c8c26eed3c2713','2026-11-16 18:48:27'),(31,'nina123@artalley.local','c0e62b2e15d451cb2e0f8c7de8d29bf4:426fef4905e43519aecee30f110a6268f08901c94c5cb0999327708ab941555bd25cdd0b69c5412f1d7cd266607694d8d0c9f60476de022ccc3fbbe45d20392b','2026-11-16 22:47:43'),(32,'kitten@artalley.local','312e9759c05579e4d1a8c963316a3a23:b3c0664f5404c39ff0a2da75ede35554029ca92f357b2d314cc764f1fb6e2d6bb3aae3ea18a212f94f08760ad738f2b21d88e6309bdedbc71c6abb567e8bb823','2026-11-16 22:51:13');
/*!40000 ALTER TABLE `accounts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `admin_audit`
--

DROP TABLE IF EXISTS `admin_audit`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_audit` (
  `id` int NOT NULL AUTO_INCREMENT,
  `admin_id` int NOT NULL,
  `action` enum('act_as','suspend','unsuspend','role','hide','unhide','report','payout','tag_approve','tag_reject','tag_delete','art_delete') COLLATE utf8mb4_unicode_ci NOT NULL,
  `target_user_id` int DEFAULT NULL,
  `detail` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `admin_id` (`admin_id`),
  CONSTRAINT `admin_audit_ibfk_1` FOREIGN KEY (`admin_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin_audit`
--

LOCK TABLES `admin_audit` WRITE;
/*!40000 ALTER TABLE `admin_audit` DISABLE KEYS */;
INSERT INTO `admin_audit` VALUES (1,1,'act_as',2,'','2026-11-16 05:34:34'),(3,1,'act_as',3,'','2026-11-16 12:06:32'),(17,1,'act_as',8,'','2026-11-16 21:40:00'),(18,1,'act_as',7,'','2026-11-16 21:57:08'),(19,1,'act_as',8,'','2026-11-16 22:04:45'),(20,1,'act_as',30,'','2026-11-16 22:12:35'),(21,1,'act_as',5,'','2026-11-16 22:12:46'),(22,1,'act_as',4,'','2026-11-16 22:16:08'),(23,1,'act_as',3,'','2026-11-16 22:16:59'),(24,1,'act_as',8,'','2026-11-16 22:32:36');
/*!40000 ALTER TABLE `admin_audit` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `artist_follows`
--

DROP TABLE IF EXISTS `artist_follows`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `artist_follows` (
  `follower_id` int NOT NULL,
  `artist_id` int NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`follower_id`,`artist_id`),
  KEY `artist_id` (`artist_id`),
  CONSTRAINT `artist_follows_ibfk_1` FOREIGN KEY (`follower_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `artist_follows_ibfk_2` FOREIGN KEY (`artist_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `artist_follows`
--

LOCK TABLES `artist_follows` WRITE;
/*!40000 ALTER TABLE `artist_follows` DISABLE KEYS */;
INSERT INTO `artist_follows` VALUES (2,3,'2026-11-16 02:41:17'),(2,7,'2026-11-16 02:41:17'),(20,7,'2026-11-16 02:41:17');
/*!40000 ALTER TABLE `artist_follows` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `artist_profile_tags`
--

DROP TABLE IF EXISTS `artist_profile_tags`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `artist_profile_tags` (
  `artist_id` int NOT NULL,
  `tag_id` int NOT NULL,
  PRIMARY KEY (`artist_id`,`tag_id`),
  KEY `tag_id` (`tag_id`),
  CONSTRAINT `artist_profile_tags_ibfk_1` FOREIGN KEY (`artist_id`) REFERENCES `artist_profiles` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `artist_profile_tags_ibfk_2` FOREIGN KEY (`tag_id`) REFERENCES `tags` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `artist_profile_tags`
--

LOCK TABLES `artist_profile_tags` WRITE;
/*!40000 ALTER TABLE `artist_profile_tags` DISABLE KEYS */;
INSERT INTO `artist_profile_tags` VALUES (7,1),(5,2),(6,3),(3,5),(4,6),(5,7),(6,7),(4,8),(7,8),(3,9),(6,9),(8,9),(3,10),(8,10),(7,11),(4,12),(7,12),(3,27),(3,28);
/*!40000 ALTER TABLE `artist_profile_tags` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `artist_profiles`
--

DROP TABLE IF EXISTS `artist_profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `artist_profiles` (
  `user_id` int NOT NULL,
  `bio` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `bio_tr` text COLLATE utf8mb4_unicode_ci,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `commission_guidelines` text COLLATE utf8mb4_unicode_ci,
  `commission_guidelines_tr` text COLLATE utf8mb4_unicode_ci,
  `city_tr` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cover_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `commission_open` tinyint(1) NOT NULL DEFAULT '0',
  `commission_min` decimal(10,2) NOT NULL DEFAULT '0.00',
  `offers_physical` tinyint(1) NOT NULL DEFAULT '0',
  `offers_digital` tinyint(1) NOT NULL DEFAULT '1',
  `prep_days` tinyint NOT NULL DEFAULT '3',
  `transit_min` tinyint NOT NULL DEFAULT '2',
  `transit_max` tinyint NOT NULL DEFAULT '4',
  `ship_fee` decimal(10,2) NOT NULL DEFAULT '60.00',
  `return_days` tinyint NOT NULL DEFAULT '7',
  `social_instagram` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `social_x` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `social_facebook` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `social_tiktok` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `social_website` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`user_id`),
  CONSTRAINT `artist_profiles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `artist_profiles_chk_1` CHECK ((`transit_min` <= `transit_max`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `artist_profiles`
--

LOCK TABLES `artist_profiles` WRITE;
/*!40000 ALTER TABLE `artist_profiles` DISABLE KEYS */;
INSERT INTO `artist_profiles` VALUES (3,'วาดภาพสีน้ำโทนอบอุ่น ชอบดอกไม้และทิวทัศน์เมืองเล็ก ๆ','Warm-toned watercolors. I love flowers and small-town scenery.','เชียงใหม่','รับวาดภาพสีน้ำ คน สัตว์เลี้ยง และธรรมชาติ กรุณาแนบรูปอ้างอิงที่ชัดเจน ฉากหลังที่ซับซ้อนอาจมีค่าใช้จ่ายเพิ่ม','I paint watercolour portraits of people, pets and nature. Please attach clear reference photos. Complex backgrounds may cost extra.','Chiang Mai',NULL,1,1500.00,1,0,2,2,3,50.00,7,'mali.watercolor',NULL,'MaliWatercolor',NULL,NULL),(4,'นักวาดพิกเซลอาร์ต รับทำตัวละครเกมและไอคอน','Pixel artist taking commissions for game characters and icons.','กรุงเทพฯ',NULL,NULL,'Bangkok',NULL,1,800.00,0,1,3,2,4,60.00,7,NULL,'kaipixel',NULL,NULL,'kaipixel.itch.io'),(5,'ภาพเหมือนบุคคลแบบเหมือนจริง ทั้งดิจิทัลและสีน้ำมัน','Realistic portraits in both digital and oil.','ขอนแก่น',NULL,NULL,'Khon Kaen',NULL,1,3000.00,1,1,5,2,4,80.00,14,'nina.portrait',NULL,NULL,NULL,NULL),(6,'การ์ตูนสนุก ๆ สีสด เหมาะกับของขวัญและสติกเกอร์','Fun, colorful cartoons — perfect for gifts and stickers.','ภูเก็ต',NULL,NULL,'Phuket',NULL,0,600.00,0,1,3,2,4,60.00,7,NULL,NULL,NULL,'toncartoon',NULL),(7,'วาดสไตล์อนิเมะ รับออกแบบตัวละครออริจินัลและแฟนอาร์ต','Anime-style artist designing original characters and fan art.','กรุงเทพฯ',NULL,NULL,'Bangkok',NULL,1,1200.00,0,1,3,2,4,60.00,7,'ploy.anime','ploy_draws',NULL,'ploydraws',NULL),(8,'ภาพทิวทัศน์มินิมอล เน้นแสงและพื้นที่ว่าง','Minimalist landscapes focused on light and open space.','นครราชสีมา',NULL,NULL,'Nakhon Ratchasima',NULL,1,2000.00,1,1,7,3,5,0.00,0,NULL,NULL,NULL,NULL,'arthit.art'),(30,'',NULL,NULL,NULL,NULL,NULL,NULL,0,0.00,0,1,3,2,4,60.00,7,NULL,NULL,NULL,NULL,NULL),(31,'',NULL,NULL,NULL,NULL,NULL,NULL,0,0.00,0,1,3,2,4,60.00,7,NULL,NULL,NULL,NULL,NULL),(32,'',NULL,NULL,NULL,NULL,NULL,NULL,0,0.00,0,1,3,2,4,60.00,7,NULL,NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `artist_profiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `artwork_comments`
--

DROP TABLE IF EXISTS `artwork_comments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `artwork_comments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `artwork_id` int NOT NULL,
  `author_id` int NOT NULL,
  `body` varchar(1000) COLLATE utf8mb4_unicode_ci NOT NULL,
  `body_tr` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `artwork_id` (`artwork_id`),
  KEY `author_id` (`author_id`),
  CONSTRAINT `artwork_comments_ibfk_1` FOREIGN KEY (`artwork_id`) REFERENCES `artworks` (`id`) ON DELETE CASCADE,
  CONSTRAINT `artwork_comments_ibfk_2` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `artwork_comments`
--

LOCK TABLES `artwork_comments` WRITE;
/*!40000 ALTER TABLE `artwork_comments` DISABLE KEYS */;
INSERT INTO `artwork_comments` VALUES (1,1,2,'สีสวยมากเลยค่ะ อยากได้ไปแขวนที่บ้าน','The colours are gorgeous — I\'d love to hang this at home.','2026-11-14 02:41:17');
/*!40000 ALTER TABLE `artwork_comments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `artwork_images`
--

DROP TABLE IF EXISTS `artwork_images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `artwork_images` (
  `id` int NOT NULL AUTO_INCREMENT,
  `artwork_id` int NOT NULL,
  `file_path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `position` tinyint NOT NULL,
  `caption_key` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `artwork_id` (`artwork_id`,`position`),
  CONSTRAINT `artwork_images_ibfk_1` FOREIGN KEY (`artwork_id`) REFERENCES `artworks` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=126 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `artwork_images`
--

LOCK TABLES `artwork_images` WRITE;
/*!40000 ALTER TABLE `artwork_images` DISABLE KEYS */;
INSERT INTO `artwork_images` VALUES (13,4,'artworks/demo-4.svg',0,'g_main'),(14,4,'artworks/demo-4-zoom.svg',1,'g_zoom'),(15,4,'artworks/demo-4-room.svg',2,'g_room'),(16,4,'artworks/demo-4-device.svg',3,'g_device'),(17,5,'artworks/demo-5.svg',0,'g_main'),(18,5,'artworks/demo-5-zoom.svg',1,'g_zoom'),(19,5,'artworks/demo-5-room.svg',2,'g_room'),(20,5,'artworks/demo-5-side.svg',3,'g_side'),(25,7,'artworks/demo-7.svg',0,'g_main'),(26,7,'artworks/demo-7-zoom.svg',1,'g_zoom'),(27,7,'artworks/demo-7-room.svg',2,'g_room'),(28,7,'artworks/demo-7-device.svg',3,'g_device'),(29,8,'artworks/demo-8.svg',0,'g_main'),(30,8,'artworks/demo-8-zoom.svg',1,'g_zoom'),(31,8,'artworks/demo-8-room.svg',2,'g_room'),(32,8,'artworks/demo-8-device.svg',3,'g_device'),(107,1,'artworks/demo-1.svg',0,'g_main'),(108,1,'artworks/demo-1-zoom.svg',1,'g_zoom'),(109,1,'artworks/demo-1-room.svg',2,'g_room'),(110,1,'artworks/demo-1-side.svg',3,'g_side'),(111,19,'artworks/1794814151373-4c43d297395d.jpg',0,NULL),(112,2,'artworks/demo-2.svg',0,'g_main'),(113,2,'artworks/demo-2-zoom.svg',1,'g_zoom'),(114,2,'artworks/demo-2-room.svg',2,'g_room'),(115,2,'artworks/demo-2-side.svg',3,'g_side'),(116,12,'artworks/1794840480904-bafcf5417408.jpg',0,NULL),(117,11,'artworks/1794840816497-4a860281e27d.jpg',0,NULL),(118,10,'artworks/1794841208685-721191a70fee.jpg',0,NULL),(120,9,'artworks/1794841420566-9979c5af6788.jpg',0,NULL),(121,6,'artworks/1794842058888-b070d74c660f.jpg',0,NULL),(122,3,'artworks/1794842187692-9855c47cee24.jpg',0,NULL),(123,20,'artworks/1794842912107-2c97f06083e6.jpg',0,NULL),(124,21,'artworks/1794843376089-8b54422a63ef.jpg',0,NULL),(125,22,'artworks/1794844588001-9116ddec53b6.jpg',0,NULL);
/*!40000 ALTER TABLE `artwork_images` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `artwork_reports`
--

DROP TABLE IF EXISTS `artwork_reports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `artwork_reports` (
  `id` int NOT NULL AUTO_INCREMENT,
  `artwork_id` int NOT NULL,
  `reporter_id` int NOT NULL,
  `reason` enum('inappropriate','copyright','spam','other') COLLATE utf8mb4_unicode_ci NOT NULL,
  `details` varchar(1000) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `details_tr` varchar(1000) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('open','resolved','dismissed') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'open',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `reviewed_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `artwork_id` (`artwork_id`,`reporter_id`),
  KEY `reporter_id` (`reporter_id`),
  CONSTRAINT `artwork_reports_ibfk_1` FOREIGN KEY (`artwork_id`) REFERENCES `artworks` (`id`) ON DELETE CASCADE,
  CONSTRAINT `artwork_reports_ibfk_2` FOREIGN KEY (`reporter_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `artwork_reports`
--

LOCK TABLES `artwork_reports` WRITE;
/*!40000 ALTER TABLE `artwork_reports` DISABLE KEYS */;
INSERT INTO `artwork_reports` VALUES (1,7,2,'copyright','คล้ายตัวละครจากแบรนด์ดังมาก','Looks very similar to a character from a well-known brand.','open','2026-11-15 02:41:17',NULL);
/*!40000 ALTER TABLE `artwork_reports` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `artwork_reviews`
--

DROP TABLE IF EXISTS `artwork_reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `artwork_reviews` (
  `id` int NOT NULL AUTO_INCREMENT,
  `artwork_id` int NOT NULL,
  `user_id` int NOT NULL,
  `rating` tinyint NOT NULL,
  `body` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `body_tr` text COLLATE utf8mb4_unicode_ci,
  `categories` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `photo_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `artwork_id` (`artwork_id`,`user_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `artwork_reviews_ibfk_1` FOREIGN KEY (`artwork_id`) REFERENCES `artworks` (`id`) ON DELETE CASCADE,
  CONSTRAINT `artwork_reviews_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `artwork_reviews_chk_1` CHECK ((`rating` between 1 and 5))
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `artwork_reviews`
--

LOCK TABLES `artwork_reviews` WRITE;
/*!40000 ALTER TABLE `artwork_reviews` DISABLE KEYS */;
INSERT INTO `artwork_reviews` VALUES (1,1,21,5,'คุณภาพดี คุ้มราคา','Great quality, worth the price.','quality,value','artworks/demo-1.svg','2026-11-12 02:41:17'),(2,1,22,5,'ศิลปินตอบไว น่ารักมาก','The artist replied quickly and was so lovely.','service',NULL,'2026-11-07 02:41:17'),(3,1,23,4,'สวยค่ะ แต่ส่งช้ากว่าที่คิดนิดหน่อย','Beautiful, but it arrived a little later than I expected.','appearance,shipping','artworks/demo-1.svg','2026-11-02 02:41:17'),(4,3,23,5,'งานละเอียด เห็นฝีมือชัดเจน','Very detailed — you can really see the skill.','quality,appearance','artworks/demo-3.svg','2026-11-10 02:41:17'),(5,3,24,5,'ตรงตามรูปเป๊ะ ส่งไวมาก ขอบคุณค่ะ','Exactly like the photos and super fast delivery. Thank you!','description,shipping',NULL,'2026-11-05 02:41:17'),(6,3,25,5,'ชอบมาก สีสวยกว่าในรูปอีก','Love it — the colours are even nicer than in the photos.','appearance','artworks/demo-3.svg','2026-10-31 02:41:17'),(7,3,26,5,'แพ็กมาดีมาก ไม่มีรอยยับเลย','Packed really well, not a single crease.','shipping,quality',NULL,'2026-10-26 02:41:17'),(8,6,26,4,'โอเค ตามราคา','Okay for the price.','value','artworks/demo-6.svg','2026-11-07 02:41:17'),(9,6,27,5,'งานละเอียด เห็นฝีมือชัดเจน','Very detailed — you can really see the skill.','quality,appearance',NULL,'2026-11-02 02:41:17'),(10,7,27,5,'ชอบมาก สีสวยกว่าในรูปอีก','Love it — the colours are even nicer than in the photos.','appearance','artworks/demo-7.svg','2026-11-06 02:41:17'),(11,7,28,5,'แพ็กมาดีมาก ไม่มีรอยยับเลย','Packed really well, not a single crease.','shipping,quality',NULL,'2026-11-01 02:41:17'),(12,9,29,5,'ไฟล์ละเอียดมาก พิมพ์ออกมาสวย','Very high-resolution file — it prints beautifully.','quality','artworks/demo-9.svg','2026-11-04 02:41:17'),(13,9,20,4,'โอเค ตามราคา','Okay for the price.','value',NULL,'2026-10-30 02:41:17'),(14,9,21,5,'งานละเอียด เห็นฝีมือชัดเจน','Very detailed — you can really see the skill.','quality,appearance','artworks/demo-9.svg','2026-10-25 02:41:17'),(15,9,22,5,'ตรงตามรูปเป๊ะ ส่งไวมาก ขอบคุณค่ะ','Exactly like the photos and super fast delivery. Thank you!','description,shipping',NULL,'2026-10-20 02:41:17'),(16,9,23,5,'ชอบมาก สีสวยกว่าในรูปอีก','Love it — the colours are even nicer than in the photos.','appearance','artworks/demo-9.svg','2026-10-15 02:41:17'),(17,10,20,5,'ตรงตามรูปเป๊ะ ส่งไวมาก ขอบคุณค่ะ','Exactly like the photos and super fast delivery. Thank you!','description,shipping','artworks/demo-10.svg','2026-11-03 02:41:17'),(18,10,21,5,'ชอบมาก สีสวยกว่าในรูปอีก','Love it — the colours are even nicer than in the photos.','appearance',NULL,'2026-10-29 02:41:17'),(19,11,21,5,'คุณภาพดี คุ้มราคา','Great quality, worth the price.','quality,value','artworks/demo-11.svg','2026-11-02 02:41:17'),(20,11,22,5,'ศิลปินตอบไว น่ารักมาก','The artist replied quickly and was so lovely.','service',NULL,'2026-10-28 02:41:17'),(21,11,23,4,'สวยค่ะ แต่ส่งช้ากว่าที่คิดนิดหน่อย','Beautiful, but it arrived a little later than I expected.','appearance,shipping','artworks/demo-11.svg','2026-10-23 02:41:17'),(22,12,22,5,'ซื้อเป็นของขวัญ คนรับชอบมาก','Bought it as a gift and they loved it.','appearance,value','artworks/demo-12.svg','2026-11-01 02:41:17');
/*!40000 ALTER TABLE `artwork_reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `artwork_tags`
--

DROP TABLE IF EXISTS `artwork_tags`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `artwork_tags` (
  `artwork_id` int NOT NULL,
  `tag_id` int NOT NULL,
  PRIMARY KEY (`artwork_id`,`tag_id`),
  KEY `tag_id` (`tag_id`),
  CONSTRAINT `artwork_tags_ibfk_1` FOREIGN KEY (`artwork_id`) REFERENCES `artworks` (`id`) ON DELETE CASCADE,
  CONSTRAINT `artwork_tags_ibfk_2` FOREIGN KEY (`tag_id`) REFERENCES `tags` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `artwork_tags`
--

LOCK TABLES `artwork_tags` WRITE;
/*!40000 ALTER TABLE `artwork_tags` DISABLE KEYS */;
INSERT INTO `artwork_tags` VALUES (10,1),(5,2),(21,2),(7,3),(8,3),(22,3),(11,4),(1,5),(2,5),(20,5),(22,5),(3,6),(4,6),(5,7),(6,7),(8,7),(3,8),(9,8),(10,8),(2,9),(4,9),(7,9),(1,10),(11,10),(12,10),(21,10),(4,14),(9,16),(10,16),(6,17),(9,17),(10,17),(11,17),(19,17),(20,17),(21,17),(22,17),(12,18),(19,20),(20,20),(22,20),(12,21),(21,21),(9,24),(10,24),(19,27),(20,27),(22,27),(12,28),(19,41),(20,41),(22,41),(21,58);
/*!40000 ALTER TABLE `artwork_tags` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `artworks`
--

DROP TABLE IF EXISTS `artworks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `artworks` (
  `id` int NOT NULL AUTO_INCREMENT,
  `artist_id` int NOT NULL,
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `title_tr` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `description_tr` text COLLATE utf8mb4_unicode_ci,
  `format` enum('physical','digital') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'digital',
  `purpose` enum('for_sale','portfolio') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'for_sale',
  `price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `sale_percent` tinyint NOT NULL DEFAULT '0',
  `availability` enum('available','reserved','sold','paused') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'available',
  `stock` int NOT NULL DEFAULT '1',
  `options` json DEFAULT NULL,
  `status` enum('draft','published','unpublished') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'published',
  `moderation_hidden` tinyint(1) NOT NULL DEFAULT '0',
  `is_bestseller` tinyint(1) NOT NULL DEFAULT '0',
  `carts_seed` int NOT NULL DEFAULT '0',
  `is_demo` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `artist_id` (`artist_id`),
  KEY `idx_artworks_public` (`status`,`moderation_hidden`,`created_at`),
  CONSTRAINT `artworks_ibfk_1` FOREIGN KEY (`artist_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `artworks_chk_1` CHECK ((`price` >= 0)),
  CONSTRAINT `artworks_chk_2` CHECK ((`sale_percent` between 0 and 90)),
  CONSTRAINT `artworks_chk_3` CHECK ((`stock` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `artworks`
--

LOCK TABLES `artworks` WRITE;
/*!40000 ALTER TABLE `artworks` DISABLE KEYS */;
INSERT INTO `artworks` VALUES (1,3,'ทุ่งดอกไม้ยามเช้า','สีน้ำบนกระดาษ 300 แกรม ขนาด A4','Morning Flower Field','Watercolor on 300 gsm paper, A4 size','physical','for_sale',2500.00,0,'sold',0,NULL,'published',0,0,4,1,'2026-11-02 02:41:17','2026-11-16 18:36:38'),(2,3,'ตลาดเช้าเชียงใหม่','ภาพประกอบสีน้ำ บรรยากาศตลาดเช้า ขนาด A3','Chiang Mai Morning Market','Watercolor illustration of a morning market scene, A3 size','physical','for_sale',3200.00,0,'sold',1,NULL,'published',0,0,0,1,'2026-11-03 02:41:17','2026-11-16 21:18:09'),(3,4,'นักรบพิกเซล','ตัวละครเกมขนาด 64x64 พร้อมแอนิเมชันเดิน (ไฟล์ PNG + GIF)','Pixel Warrior','64x64 game character with a walking animation (PNG + GIF files)','digital','for_sale',100.00,20,'available',1,NULL,'published',0,1,22,1,'2026-11-04 02:41:17','2026-11-16 22:16:27'),(4,4,'หมู่บ้านพิกเซล','ฉากเกมแนว RPG ขนาด 320x180','Pixel Village','RPG-style game scene, 320x180','digital','portfolio',0.00,0,'available',1,NULL,'published',0,0,0,1,'2026-11-05 02:41:17','2026-11-16 03:04:55'),(5,5,'ภาพเหมือนคุณยาย','ภาพเหมือนบุคคลสีน้ำมันบนผ้าใบ','Portrait of Grandma','Oil portrait on canvas','physical','portfolio',0.00,0,'available',1,NULL,'published',0,0,0,1,'2026-11-06 02:41:17','2026-11-16 03:04:55'),(6,5,'Female Portrait Woman With Long Hair','ภาพเหมือนดิจิทัล ความละเอียดสูง พร้อมไฟล์ PSD','Digital Portrait','High-resolution digital portrait, PSD file included','digital','for_sale',350.00,0,'available',1,NULL,'published',0,0,0,1,'2026-11-07 02:41:17','2026-11-16 22:14:18'),(7,6,'แมวส้มจอมซน','การ์ตูนแมวสีสด ไฟล์ PNG พื้นหลังใส เหมาะทำสติกเกอร์','Mischievous Orange Cat','Brightly colored cartoon cat, transparent PNG, great for stickers','digital','for_sale',700.00,0,'available',1,NULL,'published',0,0,0,1,'2026-11-08 02:41:17','2026-11-16 03:04:55'),(8,6,'ครอบครัวการ์ตูน','วาดครอบครัวเป็นการ์ตูน ตัวอย่างงานรับวาด','Cartoon Family','A family drawn in cartoon style — a commission sample','digital','portfolio',0.00,0,'available',1,NULL,'published',0,0,0,1,'2026-11-09 02:41:17','2026-11-16 03:04:55'),(9,7,'Fantasy Librarian Portrait','ตัวละครออริจินัลสไตล์อนิเมะ ไฟล์ 4K','Girl Under the Moonlight','Anime-style original character, 4K file','digital','for_sale',750.00,15,'available',1,NULL,'published',0,1,12,1,'2026-11-10 02:41:17','2026-11-16 22:03:56'),(10,7,'Wizard Summoning Creature','Character sheet 3 มุมมอง','Character Design: The Mage','Character sheet with 3 views','digital','for_sale',240.00,0,'available',1,NULL,'published',0,0,0,1,'2026-11-11 02:41:17','2026-11-16 22:00:08'),(11,8,'ภูเขาในหมอก','ภาพทิวทัศน์มินิมอล ไฟล์สำหรับพิมพ์ขนาด A2','Mountains in the Mist','Minimalist landscape, print-ready A2 file','digital','for_sale',2200.00,25,'available',1,NULL,'published',0,1,7,1,'2026-11-12 02:41:17','2026-11-16 03:04:55'),(12,8,'ทะเลสาบยามเย็น','อะคริลิกบนแคนวาส 40x60 ซม.','Lake at Dusk','Acrylic on canvas, 40x60 cm','physical','for_sale',4500.00,0,'reserved',1,NULL,'published',0,0,0,1,'2026-11-13 02:41:17','2026-11-16 03:04:55'),(19,3,'Whiskers in Wonderland','<b>Whiskers in Wonderland</b><br /><div><br /></div><div>A charming illustration of a fluffy white kitten with bright blue eyes, surrounded by blooming pink flowers and delicate butterflies. Soft pastel colors and watercolor-inspired textures create a dreamy, peaceful atmosphere.</div><div><br /></div><div><b>Artwork Details</b></div><div><b><br /></b></div><div>Art Type: Digital Art</div><div>Style: Fantasy, Watercolor-inspired</div><div>Subject: Animal, Cat, Nature, Flowers</div><div>File Format: JPEG</div><div>Image Resolution: 5472 × 3744 pixels</div><div><br /></div><div><b>Image Credit: </b>Quince / Pixnio</div><div><br /></div><div><span style=\"color:rgb(111, 103, 94)\">This artwork is displayed for demonstration purposes only. It is not an original creation by the demo artist and is not available for purchase.</span></div>','',NULL,'digital','for_sale',200.00,0,'available',1,'[{\"name\": \"size\", \"choices\": [{\"add\": 0, \"label\": \"A4\"}, {\"add\": 0, \"label\": \"A2\"}]}]','published',0,0,0,0,'2026-11-16 14:29:11','2026-11-16 14:29:11'),(20,3,'Winter Kitty','<b>Winter Kitty</b><div><br /></div><div>A charming winter-themed illustration featuring a fluffy gray kitten with bright turquoise eyes, wearing a cozy blue knitted hat and scarf.</div><div><br /></div><div>Surrounded by snow-covered trees, the artwork combines soft watercolor-inspired textures with cool winter colors to create a peaceful and heartwarming atmosphere.</div><div><br /></div><div><b>Artwork details</b></div><div><br /></div><div>Subject: Cat / Winter / Nature</div><div><br /></div><div>Style: Cute watercolor-inspired illustration</div><div><br /></div><div>Format: Digital image</div><div><br /></div><div>Color palette: Soft blue, turquoise, gray, and white</div>','',NULL,'physical','for_sale',1200.00,0,'available',1,NULL,'published',0,0,0,0,'2026-11-16 22:28:32','2026-11-16 22:28:32'),(21,8,'Evening Reflections','<div>A peaceful landscape painting capturing the beauty of a lake at sunset. Soft shades of blue, lavender, and golden yellow blend across the dramatic sky, reflecting gently on the calm water. Silhouettes of distant islands and trees create a serene atmosphere, expressing the quiet beauty of nature.</div>','',NULL,'physical','for_sale',350.00,0,'available',1,'[{\"name\": \"Size\", \"choices\": [{\"add\": 0, \"label\": \"A4\"}]}]','published',0,0,0,0,'2026-11-16 22:36:16','2026-11-16 22:36:16'),(22,3,'Kitty in Bloom','<b>Kitten in Bloom</b><div><br /></div><div>A charming illustration of an adorable gray kitten with sparkling blue eyes, resting inside a woven basket surrounded by delicate pastel flowers.</div><div><br /></div><div>Soft pink, lavender, and blue tones create a dreamy, peaceful atmosphere. The watercolor-inspired textures bring warmth and sweetness to this delightful springtime scene.</div><div><br /></div><div><b>Artwork Details</b></div><div>Style: Cute watercolor-inspired illustration</div><div>Subject: Cat, Flowers, Nature</div><div>Color Palette: Pastel pink, lavender, blue, and cream</div><div>Format: Digital image (if supplied as a downloadable file)</div>','',NULL,'digital','for_sale',800.00,0,'available',1,NULL,'published',0,0,0,0,'2026-11-16 22:56:28','2026-11-16 22:56:28');
/*!40000 ALTER TABLE `artworks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cart_items`
--

DROP TABLE IF EXISTS `cart_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart_items` (
  `user_id` int NOT NULL,
  `artwork_id` int NOT NULL,
  `option_key` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `note` varchar(300) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `qty` int NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`,`artwork_id`),
  KEY `artwork_id` (`artwork_id`),
  CONSTRAINT `cart_items_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `cart_items_ibfk_2` FOREIGN KEY (`artwork_id`) REFERENCES `artworks` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_items`
--

LOCK TABLES `cart_items` WRITE;
/*!40000 ALTER TABLE `cart_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `cart_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `commission_references`
--

DROP TABLE IF EXISTS `commission_references`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `commission_references` (
  `id` int NOT NULL AUTO_INCREMENT,
  `request_id` int NOT NULL,
  `file_path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `position` tinyint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `request_id` (`request_id`),
  CONSTRAINT `commission_references_ibfk_1` FOREIGN KEY (`request_id`) REFERENCES `commission_requests` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `commission_references`
--

LOCK TABLES `commission_references` WRITE;
/*!40000 ALTER TABLE `commission_references` DISABLE KEYS */;
/*!40000 ALTER TABLE `commission_references` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `commission_request_tags`
--

DROP TABLE IF EXISTS `commission_request_tags`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `commission_request_tags` (
  `request_id` int NOT NULL,
  `tag_id` int NOT NULL,
  PRIMARY KEY (`request_id`,`tag_id`),
  KEY `tag_id` (`tag_id`),
  CONSTRAINT `commission_request_tags_ibfk_1` FOREIGN KEY (`request_id`) REFERENCES `commission_requests` (`id`) ON DELETE CASCADE,
  CONSTRAINT `commission_request_tags_ibfk_2` FOREIGN KEY (`tag_id`) REFERENCES `tags` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `commission_request_tags`
--

LOCK TABLES `commission_request_tags` WRITE;
/*!40000 ALTER TABLE `commission_request_tags` DISABLE KEYS */;
INSERT INTO `commission_request_tags` VALUES (1,1),(3,1),(4,1),(9,1),(2,5),(3,8),(9,8),(2,10),(4,11),(1,12),(9,21);
/*!40000 ALTER TABLE `commission_request_tags` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `commission_requests`
--

DROP TABLE IF EXISTS `commission_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `commission_requests` (
  `id` int NOT NULL AUTO_INCREMENT,
  `customer_id` int NOT NULL,
  `artist_id` int NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `description_tr` text COLLATE utf8mb4_unicode_ci,
  `budget` decimal(10,2) NOT NULL,
  `deadline` date DEFAULT NULL,
  `art_type` enum('physical','digital','mixed') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `service_id` int DEFAULT NULL,
  `delivery_method` enum('digital_file','physical_shipping','pickup') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reference_image_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('pending','accepted','declined','cancelled','delivered','completed') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `quote_price` decimal(10,2) DEFAULT NULL,
  `quote_deadline` date DEFAULT NULL,
  `quote_status` enum('none','proposed','agreed') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'none',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `customer_id` (`customer_id`),
  KEY `artist_id` (`artist_id`),
  CONSTRAINT `commission_requests_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `commission_requests_ibfk_2` FOREIGN KEY (`artist_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `commission_requests_chk_1` CHECK ((`budget` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `commission_requests`
--

LOCK TABLES `commission_requests` WRITE;
/*!40000 ALTER TABLE `commission_requests` DISABLE KEYS */;
INSERT INTO `commission_requests` VALUES (1,2,7,'อยากได้ภาพตัวละครออริจินัลสไตล์อนิเมะ ผมสีเงิน ถือดาบ พื้นหลังท้องฟ้ายามค่ำ','I\'d like an anime-style original character with silver hair, holding a sword, against a night-sky background.',1500.00,NULL,'digital',NULL,'digital_file',NULL,'completed',1600.00,NULL,'agreed','2026-11-06 02:41:17','2026-11-16 15:25:08'),(2,2,3,'ภาพสีน้ำบ้านไม้ริมทุ่งนา ขนาด A3 เอาไว้เป็นของขวัญขึ้นบ้านใหม่ของคุณแม่','A watercolour of a wooden house by the rice fields, A3, as a housewarming gift for my mum.',2000.00,'2026-12-26','physical',NULL,'physical_shipping',NULL,'pending',2400.00,'2026-12-21','proposed','2026-11-14 02:41:17','2026-11-16 15:25:08'),(3,2,7,'วาดแมวของฉันเป็นนักเวทย์สไตล์อนิเมะ ใส่หมวกแม่มดสีม่วง ถือไม้เท้า','Draw my cat as an anime-style wizard in a purple witch hat, holding a staff.',1800.00,'2026-12-11','digital',NULL,'digital_file',NULL,'accepted',1800.00,'2026-12-07','agreed','2026-11-10 02:41:17','2026-11-16 15:25:08'),(4,5,7,'ขอภาพแฟนอาร์ตตัวละครจากเกมที่ชอบ ท่ายืนเต็มตัว พื้นหลังโปร่งใส ใช้ทำสแตนดี้','Fan art of a character from my favourite game — full-body standing pose, transparent background, for an acrylic standee.',1300.00,NULL,'digital',NULL,'digital_file',NULL,'pending',NULL,NULL,'none','2026-11-15 14:41:17','2026-11-16 15:25:08'),(9,2,3,'i love cate makkkkkaaaa',NULL,1500.00,'2026-11-17','physical',24,'physical_shipping',NULL,'completed',1500.00,'2026-11-17','agreed','2026-11-16 21:14:01','2026-11-16 21:17:16'),(10,2,3,'I would like a horizontal watercolor painting, approximately 40 × 30 cm, with the cat as the main subject and the Loy Krathong festival scenery in the background.\r\nThe cat should be sitting by a peaceful river, looking excited and happy while watching colorful krathongs floating on the water. Please include glowing lanterns, beautiful reflections, and traditional Thai festival decorations in the background.\r\n\r\nI would love a soft pastel color palette with warm golden lighting to create a magical, cheerful, and cozy atmosphere.\r\n\r\nPlease make the cat the main focus of the painting, with the Loy Krathong celebration adding a beautiful Thai cultural touch.',NULL,1500.00,'2026-11-30','physical',24,'physical_shipping',NULL,'completed',1500.00,'2026-11-30','agreed','2026-11-16 23:10:47','2026-11-16 23:16:20');
/*!40000 ALTER TABLE `commission_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `commission_reviews`
--

DROP TABLE IF EXISTS `commission_reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `commission_reviews` (
  `request_id` int NOT NULL,
  `rating` tinyint NOT NULL,
  `body` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `body_tr` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`request_id`),
  CONSTRAINT `commission_reviews_ibfk_1` FOREIGN KEY (`request_id`) REFERENCES `commission_requests` (`id`) ON DELETE CASCADE,
  CONSTRAINT `commission_reviews_chk_1` CHECK ((`rating` between 1 and 5))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `commission_reviews`
--

LOCK TABLES `commission_reviews` WRITE;
/*!40000 ALTER TABLE `commission_reviews` DISABLE KEYS */;
INSERT INTO `commission_reviews` VALUES (1,5,'งานสวยมาก ส่งตรงเวลา คุยง่ายค่ะ','Beautiful work, delivered on time, and easy to talk to.','2026-11-16 15:25:08'),(9,5,'goodmaskkk',NULL,'2026-11-16 21:17:27'),(10,5,'I love it',NULL,'2026-11-16 23:16:33');
/*!40000 ALTER TABLE `commission_reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `commission_services`
--

DROP TABLE IF EXISTS `commission_services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `commission_services` (
  `id` int NOT NULL AUTO_INCREMENT,
  `artist_id` int NOT NULL,
  `name` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `name_tr` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `art_type` enum('digital','physical','mixed') COLLATE utf8mb4_unicode_ci NOT NULL,
  `deliveries` set('digital_file','physical_shipping','pickup') COLLATE utf8mb4_unicode_ci NOT NULL,
  `start_price` decimal(10,2) NOT NULL,
  `days_min` smallint NOT NULL,
  `days_max` smallint NOT NULL,
  `position` tinyint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `artist_id` (`artist_id`),
  CONSTRAINT `commission_services_ibfk_1` FOREIGN KEY (`artist_id`) REFERENCES `artist_profiles` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `commission_services`
--

LOCK TABLES `commission_services` WRITE;
/*!40000 ALTER TABLE `commission_services` DISABLE KEYS */;
INSERT INTO `commission_services` VALUES (2,5,'','','physical','physical_shipping,pickup',3000.00,7,14,0),(4,4,'','','digital','digital_file',800.00,3,7,1),(5,5,'','','digital','digital_file',3000.00,3,7,1),(6,6,'','','digital','digital_file',600.00,3,7,1),(7,7,'','','digital','digital_file',1200.00,3,7,1),(24,3,'ภาพสีน้ำ: คน สัตว์เลี้ยง ธรรมชาติ','Watercolour: people, pets & nature','physical','digital_file,physical_shipping',1500.00,7,14,0),(25,8,'','','physical','physical_shipping,pickup',2000.00,7,14,0),(26,8,'','','digital','digital_file',2000.00,3,7,1);
/*!40000 ALTER TABLE `commission_services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `commission_sketches`
--

DROP TABLE IF EXISTS `commission_sketches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `commission_sketches` (
  `request_id` int NOT NULL,
  `file_path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `artist_note` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `artist_note_tr` text COLLATE utf8mb4_unicode_ci,
  `customer_feedback` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('submitted','revision_requested','approved') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'submitted',
  `round_no` tinyint NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`request_id`),
  CONSTRAINT `commission_sketches_ibfk_1` FOREIGN KEY (`request_id`) REFERENCES `commission_requests` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `commission_sketches`
--

LOCK TABLES `commission_sketches` WRITE;
/*!40000 ALTER TABLE `commission_sketches` DISABLE KEYS */;
INSERT INTO `commission_sketches` VALUES (3,'sketches/demo-sketch-3.svg','ท่ายกไม้เท้าขึ้น หมวกเอียงนิดหน่อย','Staff raised up, hat tilted slightly.','','submitted',1,'2026-11-15 21:53:17'),(9,'sketches/1794838592684-4b50ac47b70d.jpg','',NULL,'','approved',2,'2026-11-16 21:16:32'),(10,'sketches/1794845735977-1c4e638e6404.jpg','',NULL,'','approved',1,'2026-11-16 23:15:35');
/*!40000 ALTER TABLE `commission_sketches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `favorites`
--

DROP TABLE IF EXISTS `favorites`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `favorites` (
  `user_id` int NOT NULL,
  `artwork_id` int NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`,`artwork_id`),
  KEY `artwork_id` (`artwork_id`),
  CONSTRAINT `favorites_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `favorites_ibfk_2` FOREIGN KEY (`artwork_id`) REFERENCES `artworks` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `favorites`
--

LOCK TABLES `favorites` WRITE;
/*!40000 ALTER TABLE `favorites` DISABLE KEYS */;
INSERT INTO `favorites` VALUES (2,1,'2026-11-16 02:41:17'),(2,9,'2026-11-16 02:41:17'),(20,9,'2026-11-16 02:41:17'),(21,3,'2026-11-16 02:41:17'),(22,11,'2026-11-16 02:41:17');
/*!40000 ALTER TABLE `favorites` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `message_threads`
--

DROP TABLE IF EXISTS `message_threads`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `message_threads` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_a` int NOT NULL,
  `user_b` int NOT NULL,
  `artwork_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_a` (`user_a`),
  KEY `user_b` (`user_b`),
  KEY `artwork_id` (`artwork_id`),
  CONSTRAINT `message_threads_ibfk_1` FOREIGN KEY (`user_a`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `message_threads_ibfk_2` FOREIGN KEY (`user_b`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `message_threads_ibfk_3` FOREIGN KEY (`artwork_id`) REFERENCES `artworks` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=702 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `message_threads`
--

LOCK TABLES `message_threads` WRITE;
/*!40000 ALTER TABLE `message_threads` DISABLE KEYS */;
INSERT INTO `message_threads` VALUES (701,2,7,9,'2026-11-14 02:41:17');
/*!40000 ALTER TABLE `message_threads` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `recipient_id` int NOT NULL,
  `actor_id` int DEFAULT NULL,
  `icon` varchar(8) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 0xF09F9494,
  `msg_key` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `vars` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `body` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `body_tr` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `link` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `read_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `actor_id` (`actor_id`),
  KEY `idx_notif` (`recipient_id`,`created_at`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`recipient_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `notifications_ibfk_2` FOREIGN KEY (`actor_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=82 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (1,2,NULL,'🎨','n_sketch','{}','ท่ายกไม้เท้าขึ้น หมวกเอียงนิดหน่อย','Staff raised up, hat tilted slightly.','#/commission/3','2026-11-16 23:17:26','2026-11-15 21:53:17'),(2,2,NULL,'💰','n_quote','{\"n\":\"มะลิ สีน้ำ\",\"p\":\"฿2,400\"}','',NULL,'#/commission/2','2026-11-16 23:17:26','2026-11-15 02:41:17'),(3,2,NULL,'📣','n_welcome','{}','',NULL,'#/match','2026-11-05 02:41:17','2026-11-04 02:41:17'),(4,7,NULL,'🎨','n_newReq','{\"n\":\"Nina Portrait\"}','ขอภาพแฟนอาร์ตตัวละครจากเกมที่ชอบ...','Fan art of a character from my favourite game…','#/commission/4',NULL,'2026-11-15 14:41:17'),(5,3,NULL,'📦','n_order','{\"id\":502,\"n\":\"ลูกค้าทดลอง\"}','ตลาดเช้าเชียงใหม่','Chiang Mai Morning Market','#/dashboard/orders','2026-11-16 23:17:21','2026-11-15 02:41:17'),(6,1,NULL,'🚩','n_report','{\"t\":\"แมวส้มจอมซน\"}','',NULL,'#/admin',NULL,'2026-11-15 02:41:17'),(7,3,2,'💬','n_comment','{\"n\":\"ลูกค้าทดลอง\",\"t\":\"ทุ่งดอกไม้ยามเช้า\"}','Test Q1: is the frame included?',NULL,'#/artwork/1','2026-11-16 23:17:21','2026-11-16 04:46:25'),(8,3,2,'💬','n_comment','{\"n\":\"ลูกค้าทดลอง\",\"t\":\"ทุ่งดอกไม้ยามเช้า\"}','Test Q2: can you ship to Phuket?',NULL,'#/artwork/1','2026-11-16 23:17:21','2026-11-16 04:46:27'),(9,3,2,'💬','n_comment','{\"n\":\"ลูกค้าทดลอง\",\"t\":\"ทุ่งดอกไม้ยามเช้า\"}','Test Q3: what paper do you use?',NULL,'#/artwork/1','2026-11-16 23:17:21','2026-11-16 04:46:28'),(10,3,2,'💬','n_comment','{\"n\":\"ลูกค้าทดลอง\",\"t\":\"ทุ่งดอกไม้ยามเช้า\"}','Test Q1: is the frame included?',NULL,'#/artwork/1','2026-11-16 23:17:21','2026-11-16 04:47:06'),(11,3,2,'💬','n_comment','{\"n\":\"ลูกค้าทดลอง\",\"t\":\"ทุ่งดอกไม้ยามเช้า\"}','Test Q2: can you ship to Phuket?',NULL,'#/artwork/1','2026-11-16 23:17:21','2026-11-16 04:47:07'),(12,3,2,'💬','n_comment','{\"n\":\"ลูกค้าทดลอง\",\"t\":\"ทุ่งดอกไม้ยามเช้า\"}','Test Q3: what paper do you use?',NULL,'#/artwork/1','2026-11-16 23:17:21','2026-11-16 04:47:08'),(13,3,2,'💬','n_comment','{\"n\":\"ลูกค้าทดลอง\",\"t\":\"ทุ่งดอกไม้ยามเช้า\"}','Test Q1: is the frame included?',NULL,'#/artwork/1','2026-11-16 23:17:21','2026-11-16 04:57:27'),(14,3,2,'💬','n_comment','{\"n\":\"ลูกค้าทดลอง\",\"t\":\"ทุ่งดอกไม้ยามเช้า\"}','Test Q2: can you ship to Phuket?',NULL,'#/artwork/1','2026-11-16 23:17:21','2026-11-16 04:57:29'),(15,3,2,'💬','n_comment','{\"n\":\"ลูกค้าทดลอง\",\"t\":\"ทุ่งดอกไม้ยามเช้า\"}','Test Q3: what paper do you use?',NULL,'#/artwork/1','2026-11-16 21:14:41','2026-11-16 04:57:30'),(16,3,2,'💬','n_comment','{\"n\":\"ลูกค้าทดลอง\",\"t\":\"ทุ่งดอกไม้ยามเช้า\"}','Test Q1: is the frame included?',NULL,'#/artwork/1','2026-11-16 21:14:33','2026-11-16 04:57:56'),(17,3,2,'💬','n_comment','{\"n\":\"ลูกค้าทดลอง\",\"t\":\"ทุ่งดอกไม้ยามเช้า\"}','Test Q2: can you ship to Phuket?',NULL,'#/artwork/1','2026-11-16 23:17:21','2026-11-16 04:57:57'),(18,3,2,'💬','n_comment','{\"n\":\"ลูกค้าทดลอง\",\"t\":\"ทุ่งดอกไม้ยามเช้า\"}','Test Q3: what paper do you use?',NULL,'#/artwork/1','2026-11-16 23:17:21','2026-11-16 04:57:58'),(19,3,2,'💬','n_comment','{\"n\":\"ลูกค้าทดลอง\",\"t\":\"ทุ่งดอกไม้ยามเช้า\"}','Test Q1: is the frame included?',NULL,'#/artwork/1','2026-11-16 21:14:37','2026-11-16 05:06:48'),(20,3,2,'💬','n_comment','{\"n\":\"ลูกค้าทดลอง\",\"t\":\"ทุ่งดอกไม้ยามเช้า\"}','Test Q2: can you ship to Phuket?',NULL,'#/artwork/1','2026-11-16 21:14:29','2026-11-16 05:06:49'),(21,3,2,'💬','n_comment','{\"n\":\"ลูกค้าทดลอง\",\"t\":\"ทุ่งดอกไม้ยามเช้า\"}','Test Q3: what paper do you use?',NULL,'#/artwork/1','2026-11-16 18:36:57','2026-11-16 05:06:51'),(25,7,2,'📦','n_order','{\"id\":504,\"n\":\"ลูกค้าทดลอง\"}','ออกแบบตัวละคร: นักเวทย์','Character Design: The Mage','#/dashboard/orders',NULL,'2026-11-16 05:28:00'),(26,8,2,'📦','n_order','{\"id\":505,\"n\":\"ลูกค้าทดลอง\"}','ภูเขาในหมอก','Mountains in the Mist','#/dashboard/orders',NULL,'2026-11-16 05:28:00'),(49,3,2,'📦','n_order','{\"id\":506,\"n\":\"ลูกค้าทดลอง\"}','Whiskers in Wonderland',NULL,'#/dashboard/orders','2026-11-16 21:14:25','2026-11-16 18:32:26'),(50,3,2,'📦','n_order','{\"id\":507,\"n\":\"ลูกค้าทดลอง\"}','Whiskers in Wonderland',NULL,'#/dashboard/orders','2026-11-16 18:36:53','2026-11-16 18:36:04'),(51,3,2,'📦','n_order','{\"id\":508,\"n\":\"ลูกค้าทดลอง\"}','ทุ่งดอกไม้ยามเช้า',NULL,'#/dashboard/orders','2026-11-16 18:36:55','2026-11-16 18:36:38'),(52,2,3,'🚚','n_shipped','{\"id\":502}','12233',NULL,'#/orders','2026-11-16 23:17:26','2026-11-16 18:37:12'),(53,2,3,'🚚','n_shipped','{\"id\":508}','1222',NULL,'#/orders','2026-11-16 23:17:26','2026-11-16 18:37:18'),(54,3,2,'📦','n_received','{\"n\":\"ลูกค้าทดลอง\",\"id\":508}','',NULL,'#/dashboard/orders','2026-11-16 21:14:19','2026-11-16 18:37:38'),(55,30,NULL,'📣','n_welcome','{}','',NULL,'#/account',NULL,'2026-11-16 18:48:27'),(56,3,2,'📦','n_order','{\"id\":509,\"n\":\"ลูกค้าทดลอง\"}','Whiskers in Wonderland',NULL,'#/dashboard/orders','2026-11-16 21:14:22','2026-11-16 21:10:39'),(57,3,2,'🎨','n_newReq','{\"n\":\"ลูกค้าทดลอง\"}','i love cate makkkkkaaaa',NULL,'#/commission/9','2026-11-16 21:14:47','2026-11-16 21:14:01'),(58,2,3,'💰','n_quote','{\"n\":\"มะลิ สีน้ำ\",\"p\":\"฿1,500\"}','',NULL,'#/commission/9','2026-11-16 23:17:26','2026-11-16 21:15:18'),(59,3,2,'💰','n_agreed','{\"n\":\"ลูกค้าทดลอง\"}','',NULL,'#/commission/9','2026-11-16 23:17:21','2026-11-16 21:15:27'),(60,2,3,'🎨','n_status','{\"id\":9,\"s\":\"s_accepted\"}','',NULL,'#/commission/9','2026-11-16 23:17:26','2026-11-16 21:15:32'),(61,2,3,'🎨','n_sketch','{}','',NULL,'#/commission/9','2026-11-16 23:17:26','2026-11-16 21:15:45'),(62,3,2,'🎨','n_skRev','{}','moree cool tone',NULL,'#/commission/9','2026-11-16 23:17:21','2026-11-16 21:16:15'),(63,2,3,'🎨','n_sketch','{}','',NULL,'#/commission/9','2026-11-16 23:17:26','2026-11-16 21:16:32'),(64,3,2,'🎨','n_skOk','{}','',NULL,'#/commission/9','2026-11-16 21:16:56','2026-11-16 21:16:42'),(65,2,3,'🎨','n_status','{\"id\":9,\"s\":\"s_delivered\"}','',NULL,'#/commission/9','2026-11-16 23:17:26','2026-11-16 21:17:00'),(66,3,2,'🎨','n_status','{\"id\":9,\"s\":\"s_completed\"}','',NULL,'#/commission/9','2026-11-16 21:17:35','2026-11-16 21:17:16'),(67,3,2,'⭐','n_review','{\"r\":5}','goodmaskkk',NULL,'#/artist/3','2026-11-16 21:17:39','2026-11-16 21:17:27'),(68,8,2,'➕','n_follow','{\"n\":\"ลูกค้าทดลอง\"}','',NULL,'#/artist/8',NULL,'2026-11-16 21:52:04'),(69,1,8,'🏷️','n_sub_new','{\"n\":\"อาทิตย์ แลนด์สเคป\",\"t\":\"Lake\"}','',NULL,'#/admin/subjects',NULL,'2026-11-16 22:36:13'),(70,31,NULL,'📣','n_welcome','{}','',NULL,'#/account',NULL,'2026-11-16 22:47:43'),(71,32,NULL,'📣','n_welcome','{}','',NULL,'#/account',NULL,'2026-11-16 22:51:13'),(72,7,2,'📦','n_order','{\"id\":510,\"n\":\"ลูกค้าทดลอง\"}','Wizard Summoning Creature',NULL,'#/dashboard/orders',NULL,'2026-11-16 23:05:26'),(73,3,2,'🎨','n_newReq','{\"n\":\"ลูกค้าทดลอง\"}','I would like a horizontal watercolor painting, approximately 40 × 30 cm, with the cat as the main subject and the Loy Kr',NULL,'#/commission/10','2026-11-16 23:13:57','2026-11-16 23:10:47'),(74,2,3,'💰','n_quote','{\"n\":\"มะลิ สีน้ำ\",\"p\":\"฿1,500\"}','',NULL,'#/commission/10','2026-11-16 23:14:32','2026-11-16 23:14:23'),(75,3,2,'💰','n_agreed','{\"n\":\"ลูกค้าทดลอง\"}','',NULL,'#/commission/10','2026-11-16 23:17:21','2026-11-16 23:14:33'),(76,2,3,'🎨','n_status','{\"id\":10,\"s\":\"s_accepted\"}','',NULL,'#/commission/10','2026-11-16 23:17:26','2026-11-16 23:14:39'),(77,2,3,'🎨','n_sketch','{}','',NULL,'#/commission/10','2026-11-16 23:17:26','2026-11-16 23:15:36'),(78,3,2,'🎨','n_skOk','{}','',NULL,'#/commission/10','2026-11-16 23:17:21','2026-11-16 23:15:44'),(79,2,3,'🎨','n_status','{\"id\":10,\"s\":\"s_delivered\"}','',NULL,'#/commission/10','2026-11-16 23:17:26','2026-11-16 23:15:51'),(80,3,2,'🎨','n_status','{\"id\":10,\"s\":\"s_completed\"}','',NULL,'#/commission/10','2026-11-16 23:17:21','2026-11-16 23:16:20'),(81,3,2,'⭐','n_review','{\"r\":5}','I love it',NULL,'#/artist/3','2026-11-16 23:17:21','2026-11-16 23:16:33');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `artwork_id` int NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `format` enum('physical','digital') COLLATE utf8mb4_unicode_ci NOT NULL,
  `option_key` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `option_label` varchar(300) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `note` varchar(300) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `qty` int NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  KEY `artwork_id` (`artwork_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`artwork_id`) REFERENCES `artworks` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,401,1,2500.00,'physical','none','','',1),(2,402,1,2500.00,'physical','none','','',1),(3,403,1,2500.00,'physical','none','','',1),(4,404,3,900.00,'digital','personal','','',1),(5,405,3,900.00,'digital','personal','','',1),(6,406,3,900.00,'digital','personal','','',1),(7,407,3,900.00,'digital','personal','','',1),(8,408,6,3500.00,'digital','personal','','',1),(9,409,6,3500.00,'digital','personal','','',1),(10,410,7,700.00,'digital','personal','','',1),(11,411,7,700.00,'digital','personal','','',1),(12,412,9,1800.00,'digital','personal','','',1),(13,413,9,1800.00,'digital','personal','','',1),(14,414,9,1800.00,'digital','personal','','',1),(15,415,9,1800.00,'digital','personal','','',1),(16,416,9,1800.00,'digital','personal','','',1),(17,417,10,2400.00,'digital','personal','','',1),(18,418,10,2400.00,'digital','personal','','',1),(19,419,11,2200.00,'digital','personal','','',1),(20,420,11,2200.00,'digital','personal','','',1),(21,421,11,2200.00,'digital','personal','','',1),(22,422,12,4500.00,'physical','none','','',1),(23,501,9,1530.00,'digital','personal','','',1),(24,502,2,3200.00,'physical','none','','',1),(26,504,10,2400.00,'digital','personal','','',1),(27,505,11,1650.00,'digital','personal','','',1),(28,506,19,200.00,'digital','c:0','size: A4','',1),(29,507,19,200.00,'digital','c:0','size: A4','',1),(30,508,1,2950.00,'physical','oak','','',1),(31,509,19,200.00,'digital','c:0','size: A4','',1),(32,510,10,240.00,'digital','personal','','',1);
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` int NOT NULL AUTO_INCREMENT,
  `buyer_id` int NOT NULL,
  `artist_id` int NOT NULL,
  `shipping_fee` decimal(10,2) NOT NULL DEFAULT '0.00',
  `ship_name` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ship_phone` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ship_address` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `pay_method` enum('promptpay','card') COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('paid','shipped','completed') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'paid',
  `tracking_no` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `commission_rate` decimal(4,3) NOT NULL DEFAULT '0.150',
  `payout_status` enum('held','released') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'held',
  `payout_at` datetime DEFAULT NULL,
  `payout_ref` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `buyer_id` (`buyer_id`),
  KEY `artist_id` (`artist_id`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`buyer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `orders_ibfk_2` FOREIGN KEY (`artist_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=511 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (401,21,3,60.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-11-06 02:41:17'),(402,22,3,60.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-11-01 02:41:17'),(403,23,3,60.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-10-27 02:41:17'),(404,23,4,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-11-04 02:41:17'),(405,24,4,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-10-30 02:41:17'),(406,25,4,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-10-25 02:41:17'),(407,26,4,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-10-20 02:41:17'),(408,26,5,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-11-01 02:41:17'),(409,27,5,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-10-27 02:41:17'),(410,27,6,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-10-31 02:41:17'),(411,28,6,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-10-26 02:41:17'),(412,29,7,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-10-29 02:41:17'),(413,20,7,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-10-24 02:41:17'),(414,21,7,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-10-19 02:41:17'),(415,22,7,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-10-14 02:41:17'),(416,23,7,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-10-09 02:41:17'),(417,20,7,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-10-28 02:41:17'),(418,21,7,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-10-23 02:41:17'),(419,21,8,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-10-27 02:41:17'),(420,22,8,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-10-22 02:41:17'),(421,23,8,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-10-17 02:41:17'),(422,22,8,60.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-10-26 02:41:17'),(501,2,7,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-11-12 02:41:17'),(502,2,3,50.00,'ลูกค้าทดลอง','081-234-5678','99/1 ถ.สุขุมวิท แขวงคลองตัน เขตคลองเตย กรุงเทพฯ 10110','card','shipped','12233',0.150,'held',NULL,NULL,'2026-11-15 02:41:17'),(504,2,7,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-11-16 05:28:00'),(505,2,8,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-11-16 05:28:00'),(506,2,3,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-11-16 18:32:26'),(507,2,3,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-11-16 18:36:04'),(508,2,3,50.00,'ลูกค้าทดลอง','081-234-5678','99/1 ถ.สุขุมวิท แขวงคลองตัน เขตคลองเตย กรุงเทพฯ 10110','promptpay','completed','1222',0.150,'held',NULL,NULL,'2026-11-16 18:36:38'),(509,2,3,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-11-16 21:10:39'),(510,2,7,0.00,NULL,NULL,NULL,'promptpay','completed',NULL,0.150,'held',NULL,NULL,'2026-11-16 23:05:26');
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_resets`
--

DROP TABLE IF EXISTS `password_resets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_resets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `account_id` int NOT NULL,
  `token_hash` char(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires_at` datetime NOT NULL,
  `used_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `token_hash` (`token_hash`),
  KEY `account_id` (`account_id`),
  CONSTRAINT `password_resets_ibfk_1` FOREIGN KEY (`account_id`) REFERENCES `accounts` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_resets`
--

LOCK TABLES `password_resets` WRITE;
/*!40000 ALTER TABLE `password_resets` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_resets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `request_messages`
--

DROP TABLE IF EXISTS `request_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `request_messages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `request_id` int NOT NULL,
  `sender_id` int NOT NULL,
  `body` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `body_tr` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `request_id` (`request_id`),
  KEY `sender_id` (`sender_id`),
  CONSTRAINT `request_messages_ibfk_1` FOREIGN KEY (`request_id`) REFERENCES `commission_requests` (`id`) ON DELETE CASCADE,
  CONSTRAINT `request_messages_ibfk_2` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `request_messages`
--

LOCK TABLES `request_messages` WRITE;
/*!40000 ALTER TABLE `request_messages` DISABLE KEYS */;
INSERT INTO `request_messages` VALUES (1,1,2,'สวัสดีค่ะ สนใจจ้างวาดตามรายละเอียดนะคะ','Hi! I\'d like to commission this as described.','2026-11-06 02:41:17'),(2,1,7,'ได้เลยค่ะ ขอเสนอราคา 1,600 บาท รวมแก้ 2 ครั้งนะคะ','Sure! I can do it for 1,600 baht, including 2 revisions.','2026-11-07 02:41:17'),(3,2,3,'สวัสดีค่ะ ภาพ A3 สีน้ำใช้เวลาประมาณ 2 สัปดาห์ รวมค่าส่งแบบมีกรอบนะคะ','Hi! An A3 watercolour takes about 2 weeks, including framed shipping.','2026-11-15 02:41:17'),(4,3,2,'แนบรูปแมวในแชทได้ไหมคะ','Can I attach photos of my cat in the chat?','2026-11-11 02:41:17'),(5,3,7,'ส่งสเก็ตช์รอบแรกแล้วนะคะ ลองดูท่าทางก่อน','I\'ve sent the first sketch — have a look at the pose first.','2026-11-15 21:53:17');
/*!40000 ALTER TABLE `request_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tags`
--

DROP TABLE IF EXISTS `tags`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tags` (
  `id` int NOT NULL AUTO_INCREMENT,
  `category` enum('style','subject','medium','art_type') COLLATE utf8mb4_unicode_ci NOT NULL,
  `parent_id` int DEFAULT NULL,
  `name` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name_th` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_by` int DEFAULT NULL,
  `status` enum('approved','pending','rejected') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'approved',
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  KEY `parent_id` (`parent_id`),
  CONSTRAINT `tags_ibfk_1` FOREIGN KEY (`parent_id`) REFERENCES `tags` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=59 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tags`
--

LOCK TABLES `tags` WRITE;
/*!40000 ALTER TABLE `tags` DISABLE KEYS */;
INSERT INTO `tags` VALUES (1,'style',NULL,'Anime','อนิเมะ','anime',NULL,'approved',NULL),(2,'style',NULL,'Realistic','เหมือนจริง','realistic',NULL,'approved',NULL),(3,'style',NULL,'Cartoon','การ์ตูน','cartoon',NULL,'approved',NULL),(4,'style',NULL,'Minimalist','มินิมอล','minimalist',NULL,'approved',NULL),(5,'style',NULL,'Watercolor','สีน้ำ','watercolor',NULL,'approved',NULL),(6,'style',NULL,'Pixel Art','พิกเซลอาร์ต','pixel-art',NULL,'approved',NULL),(7,'subject',NULL,'Portrait','ภาพเหมือนบุคคล','portrait',NULL,'approved',NULL),(8,'subject',NULL,'Character','ตัวละคร','character',NULL,'approved',NULL),(9,'subject',NULL,'Illustration','ภาพประกอบ','illustration',NULL,'approved',NULL),(10,'subject',NULL,'Landscape','ภาพทิวทัศน์','landscape',NULL,'approved',NULL),(11,'subject',8,'Fan Art','แฟนอาร์ต','fan-art',NULL,'approved',NULL),(12,'subject',8,'Original Character','ตัวละครออริจินัล','original-character',NULL,'approved',NULL),(13,'style',NULL,'Other','อื่น ๆ','other-style',NULL,'approved',NULL),(14,'subject',NULL,'Other','อื่น ๆ','other-subject',NULL,'approved',NULL),(15,'style',NULL,'Abstract','นามธรรม','abstract',NULL,'approved',NULL),(16,'style',NULL,'Fantasy','แฟนตาซี','fantasy',NULL,'approved',NULL),(17,'art_type',NULL,'Digital Art','ศิลปะดิจิทัล','digital-art',NULL,'approved',NULL),(18,'art_type',NULL,'Traditional Art','ศิลปะดั้งเดิม (วาดมือ)','traditional-art',NULL,'approved',NULL),(19,'art_type',NULL,'Mixed Media','สื่อผสม','mixed-media',NULL,'approved',NULL),(20,'medium',NULL,'Watercolor','สีน้ำ','medium-watercolor',NULL,'approved',NULL),(21,'medium',NULL,'Oil Painting','สีน้ำมัน','oil-painting',NULL,'approved',NULL),(22,'medium',NULL,'Pencil','ดินสอ','pencil',NULL,'approved',NULL),(23,'medium',NULL,'Ink','หมึก','ink',NULL,'approved',NULL),(24,'medium',NULL,'Digital Painting','วาดดิจิทัล','digital-painting',NULL,'approved',NULL),(25,'medium',NULL,'3D Modeling','โมเดล 3 มิติ','3d-modeling',NULL,'approved',NULL),(26,'medium',NULL,'Other','อื่น ๆ','other-medium',NULL,'approved',NULL),(27,'subject',NULL,'Animal','สัตว์','animal',NULL,'approved',NULL),(28,'subject',NULL,'Nature','ธรรมชาติ','nature',NULL,'approved',NULL),(29,'subject',NULL,'Architecture','สถาปัตยกรรม','architecture',NULL,'approved',NULL),(30,'subject',NULL,'Still Life','หุ่นนิ่ง','still-life',NULL,'approved',NULL),(31,'subject',7,'Self Portrait','ภาพเหมือนตนเอง','self-portrait',NULL,'approved',NULL),(32,'subject',7,'Couple','คู่รัก','couple',NULL,'approved',NULL),(33,'subject',7,'Family','ครอบครัว','family',NULL,'approved',NULL),(34,'subject',7,'Pet Portrait','ภาพสัตว์เลี้ยง','pet-portrait',NULL,'approved',NULL),(35,'subject',8,'Game Character','ตัวละครเกม','game-character',NULL,'approved',NULL),(36,'subject',8,'Chibi','จิบิ','chibi',NULL,'approved',NULL),(37,'subject',10,'Mountain','ภูเขา','mountain',NULL,'approved',NULL),(38,'subject',10,'Beach','ชายหาด','beach',NULL,'approved',NULL),(39,'subject',10,'Cityscape','ทิวทัศน์เมือง','cityscape',NULL,'approved',NULL),(40,'subject',10,'Countryside','ชนบท','countryside',NULL,'approved',NULL),(41,'subject',27,'Cat','แมว','cat',NULL,'approved',NULL),(42,'subject',27,'Dog','สุนัข','dog',NULL,'approved',NULL),(43,'subject',27,'Bird','นก','bird',NULL,'approved',NULL),(44,'subject',27,'Wildlife','สัตว์ป่า','wildlife',NULL,'approved',NULL),(45,'subject',28,'Flowers','ดอกไม้','flowers',NULL,'approved',NULL),(46,'subject',28,'Forest','ป่าไม้','forest',NULL,'approved',NULL),(47,'subject',28,'Plants','ต้นไม้','plants',NULL,'approved',NULL),(48,'subject',29,'Buildings','อาคาร','buildings',NULL,'approved',NULL),(49,'subject',29,'Temple','วัด','temple',NULL,'approved',NULL),(50,'subject',29,'House','บ้าน','house',NULL,'approved',NULL),(51,'subject',30,'Food','อาหาร','food',NULL,'approved',NULL),(52,'subject',30,'Objects','สิ่งของ','objects',NULL,'approved',NULL),(58,'subject',10,'Lake','Lake','sub-10-mwjfei7a80wx',8,'pending','2026-11-16 22:36:13');
/*!40000 ALTER TABLE `tags` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `thread_messages`
--

DROP TABLE IF EXISTS `thread_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `thread_messages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `thread_id` int NOT NULL,
  `sender_id` int NOT NULL,
  `body` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `body_tr` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `thread_id` (`thread_id`),
  KEY `sender_id` (`sender_id`),
  CONSTRAINT `thread_messages_ibfk_1` FOREIGN KEY (`thread_id`) REFERENCES `message_threads` (`id`) ON DELETE CASCADE,
  CONSTRAINT `thread_messages_ibfk_2` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `thread_messages`
--

LOCK TABLES `thread_messages` WRITE;
/*!40000 ALTER TABLE `thread_messages` DISABLE KEYS */;
INSERT INTO `thread_messages` VALUES (1,701,2,'สวัสดีค่ะ ภาพสาวน้อยใต้แสงจันทร์ มีไฟล์แนวตั้งสำหรับทำวอลเปเปอร์มือถือไหมคะ','Hi! Does \"Girl Under the Moonlight\" come with a portrait-orientation file for a phone wallpaper?','2026-11-14 02:41:17.000'),(2,701,7,'มีค่ะ ซื้อแล้วจะได้ทั้งแนวนอนและแนวตั้งเลยนะคะ','Yes! You\'ll get both landscape and portrait versions when you buy it.','2026-11-14 07:29:17.000'),(3,701,2,'ขอบคุณค่ะ เดี๋ยวสั่งเลย','Thank you, I\'ll order it now!','2026-11-14 09:53:17.000');
/*!40000 ALTER TABLE `thread_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `thread_reads`
--

DROP TABLE IF EXISTS `thread_reads`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `thread_reads` (
  `thread_id` int NOT NULL,
  `user_id` int NOT NULL,
  `read_at` datetime(3) NOT NULL,
  PRIMARY KEY (`thread_id`,`user_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `thread_reads_ibfk_1` FOREIGN KEY (`thread_id`) REFERENCES `message_threads` (`id`) ON DELETE CASCADE,
  CONSTRAINT `thread_reads_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `thread_reads`
--

LOCK TABLES `thread_reads` WRITE;
/*!40000 ALTER TABLE `thread_reads` DISABLE KEYS */;
INSERT INTO `thread_reads` VALUES (701,2,'2026-11-16 02:41:17.327');
/*!40000 ALTER TABLE `thread_reads` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `account_id` int NOT NULL,
  `display_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `display_name_tr` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `avatar_path` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` enum('customer','artist','admin') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'customer',
  `suspended_at` datetime DEFAULT NULL,
  `suspend_reason` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `suspend_reason_tr` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_demo` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `account_id` (`account_id`,`role`),
  CONSTRAINT `users_ibfk_1` FOREIGN KEY (`account_id`) REFERENCES `accounts` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,1,'Art Alley Admin','',NULL,'admin',NULL,NULL,NULL,1,'2026-11-16 02:41:17'),(2,2,'ลูกค้าทดลอง','Demo Customer',NULL,'customer',NULL,NULL,NULL,1,'2026-11-16 02:41:17'),(3,3,'มะลิ สีน้ำ','Mali Watercolor','avatars/1794814339727-8a55b90b0a86.jpg','artist',NULL,NULL,NULL,1,'2026-11-16 02:41:17'),(4,4,'Kai Pixel','',NULL,'artist',NULL,NULL,NULL,1,'2026-11-16 02:41:17'),(5,5,'Nina Portrait','',NULL,'artist',NULL,NULL,NULL,1,'2026-11-16 02:41:17'),(6,6,'ต้น การ์ตูน','Ton Cartoon',NULL,'artist','2026-11-13 02:41:17','ลงผลงานที่ละเมิดลิขสิทธิ์ซ้ำหลายครั้ง','Repeatedly posted work that infringes copyright.',1,'2026-11-16 02:41:17'),(7,7,'พลอย อนิเมะ','Ploy Anime',NULL,'artist',NULL,NULL,NULL,1,'2026-11-16 02:41:17'),(8,8,'อาทิตย์ แลนด์สเคป','Arthit Landscape','avatars/1794840493208-e08fd6f28803.jpg','artist',NULL,NULL,NULL,1,'2026-11-16 02:41:17'),(20,20,'Garry','',NULL,'customer',NULL,NULL,NULL,1,'2026-11-16 02:41:17'),(21,21,'Jenn','',NULL,'customer',NULL,NULL,NULL,1,'2026-11-16 02:41:17'),(22,22,'Belinda','',NULL,'customer',NULL,NULL,NULL,1,'2026-11-16 02:41:17'),(23,23,'ณัฐ','Nat',NULL,'customer',NULL,NULL,NULL,1,'2026-11-16 02:41:17'),(24,24,'Mew','',NULL,'customer',NULL,NULL,NULL,1,'2026-11-16 02:41:17'),(25,25,'ปิ่น','Pin',NULL,'customer',NULL,NULL,NULL,1,'2026-11-16 02:41:17'),(26,26,'Tom','',NULL,'customer',NULL,NULL,NULL,1,'2026-11-16 02:41:17'),(27,27,'แพร','Prae',NULL,'customer',NULL,NULL,NULL,1,'2026-11-16 02:41:17'),(28,28,'Aom','',NULL,'customer',NULL,NULL,NULL,1,'2026-11-16 02:41:17'),(29,29,'Ken','',NULL,'customer',NULL,NULL,NULL,1,'2026-11-16 02:41:17'),(30,30,'Nana','',NULL,'artist',NULL,NULL,NULL,0,'2026-11-16 18:48:27'),(31,31,'Nina123','',NULL,'artist',NULL,NULL,NULL,0,'2026-11-16 22:47:43'),(32,32,'Kitten','',NULL,'artist',NULL,NULL,NULL,0,'2026-11-16 22:51:13');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'artalley'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-17  0:21:41
