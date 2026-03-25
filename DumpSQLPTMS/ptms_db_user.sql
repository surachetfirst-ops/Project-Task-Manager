-- MySQL dump 10.13  Distrib 8.0.40, for Win64 (x86_64)
--
-- Host: localhost    Database: ptms_db
-- ------------------------------------------------------
-- Server version	8.0.40

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user` (
  `UserID` int NOT NULL AUTO_INCREMENT,
  `PositionID` int DEFAULT NULL,
  `Username` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `Password` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `AccessRight` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `Name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `Email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `Tel` varchar(15) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `Acc_Status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `AvatarColor` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `HireDate` date DEFAULT (curdate()),
  PRIMARY KEY (`UserID`),
  UNIQUE KEY `Username` (`Username`),
  KEY `PositionID` (`PositionID`),
  CONSTRAINT `user_ibfk_1` FOREIGN KEY (`PositionID`) REFERENCES `position_master` (`PositionID`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
INSERT INTO `user` VALUES (1,1,'admin','1234','Admin','Songpol Bansongkit','songpol.bansongkit@PTMS.com','081-234-5655','Active','#22c55e','2024-01-15'),(2,2,'mem1','1','Member','Somchai It-Service','somchai.it-service@PTMS.com','081-222-2222','Active','avatar-1774254484483-530080394.JPG','2024-01-15'),(3,3,'mem2','1','Member','Jane Smith','jane.smith@PTMS.com','081-234-5678','Active','avatar-1774259861593-322819561.png','2024-01-15'),(4,2,'mem3','1','Member','Kittisak Devman','kittisak.devman@PTMS.com','084-555-6666','Active','#f97316','2024-06-01'),(5,4,'mem4','1','Member','Mali Rakdee','mali.rakdee@PTMS.com','085-777-8888','Active','rgb(249, 115, 22)','2024-06-01'),(6,1,'mem5','1','Member','Wichai Project','wichai.project@PTMS.com','086-999-0000','Active','#06b6d4','2024-06-01'),(7,3,'mem6','1','Member','Ananda Srichai','ananda.srichai@PTMS.com','087-123-1234','Active','rgb(168, 85, 247)','2024-06-01'),(8,2,'mem7','1','Member','Ploypailin Art','ploypailin.art@PTMS.com','088-456-7890','Active','#06b6d4','2025-02-10'),(9,4,'mem8','1','Member','Somsak Check-QC','somsak.check-qc@PTMS.com','089-987-6543','Active','#10b981','2025-02-10'),(10,3,'mem9','1','Member','Nattaya Tester','nattaya.tester@PTMS.com','090-111-3333','Active','rgb(236, 72, 153)','2025-02-10'),(11,1,'mem10','1','Member','Veera Manager','veera.manager@PTMS.com','091-222-4444','Active','#3b82f6','2025-02-10');
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-03-23 17:43:05
