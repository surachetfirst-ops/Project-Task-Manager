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
-- Table structure for table `skill_master`
--

DROP TABLE IF EXISTS `skill_master`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `skill_master` (
  `SkillID` int NOT NULL AUTO_INCREMENT,
  `SkillName` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `SkillCategory` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `SkillDescription` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`SkillID`)
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `skill_master`
--

LOCK TABLES `skill_master` WRITE;
/*!40000 ALTER TABLE `skill_master` DISABLE KEYS */;
INSERT INTO `skill_master` VALUES (1,'Node.js','IT','Backend JavaScript runtime environment'),(2,'MySQL','IT','Relational database management system'),(3,'JavaScript','IT','Programming language for web development'),(4,'Python','IT','High-level programming language for general-purpose programming'),(5,'HTML/CSS','IT','Standard markup and styling languages for web pages'),(6,'React Native','IT','Mobile app framework'),(7,'Flutter','IT','UI software development kit by Google'),(8,'Java','IT','Object-oriented programming language'),(9,'PHP','IT','Server-side scripting language'),(10,'SQL Server','IT','Microsoft relational database management system'),(11,'Quality Control (QC)','Engineering','Process of maintaining standards in manufactured products'),(12,'Test Engineering','Engineering','Process of testing software or hardware'),(13,'Machine Maintenance','Engineering','Preventative and corrective maintenance of industrial machines'),(14,'Machine Setups','Engineering','Configuring machines for production runs'),(15,'Troubleshooting','Engineering','Identifying and fixing problems in systems or machines'),(16,'Soldering','Engineering','Joining metal parts using a filler metal'),(17,'Automation','Engineering','Use of technology to perform tasks with reduced human assistance'),(18,'Metrology','Engineering','The scientific study of measurement'),(19,'PLC Programming','Engineering','Programming logic controllers for industrial automation'),(20,'Circuit Design','Engineering','Designing electronic circuits'),(21,'Data Analysis','Data','Inspecting and modeling data to discover useful information'),(22,'Business Intelligence','Data','Strategies and technologies for data analysis of business information'),(23,'Machine Learning','Data','Scientific study of algorithms and statistical models'),(24,'Tableau','Data','Data visualization software'),(25,'Excel VBA','Data','Automation in Microsoft Excel using scripts'),(26,'UI Design','Design','User interface design for software/web'),(27,'UX Research','Design','Understanding user behaviors and needs'),(28,'Project Management','Management','Planning and overseeing projects'),(29,'Agile Methodology','Management','Iterative approach to project management'),(30,'Scrum','Management','Framework for developing and sustaining complex products');
/*!40000 ALTER TABLE `skill_master` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-03-23 17:43:09
