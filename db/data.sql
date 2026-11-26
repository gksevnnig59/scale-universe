/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19-11.8.6-MariaDB, for debian-linux-gnu (x86_64)
--
-- Host: localhost    Database: webdb
-- ------------------------------------------------------
-- Server version	11.8.6-MariaDB-5ubuntu0.1 from Ubuntu

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*M!100616 SET @OLD_NOTE_VERBOSITY=@@NOTE_VERBOSITY, NOTE_VERBOSITY=0 */;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES
(1,'미시 세계'),
(2,'생물'),
(5,'인공물'),
(3,'지형·건축'),
(4,'천체');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `scale_objects`
--

DROP TABLE IF EXISTS `scale_objects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `scale_objects` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name_ko` varchar(100) NOT NULL,
  `size_m` double NOT NULL COMMENT '크기(미터)',
  `size_exp` double GENERATED ALWAYS AS (log10(`size_m`)) STORED COMMENT '크기의 log10 값(자동 계산)',
  `category_id` int(11) NOT NULL,
  `emoji` varchar(8) DEFAULT NULL COMMENT '이미지가 없을 때 대신 보여줄 이모지',
  `description` text NOT NULL,
  `image_path` varchar(255) DEFAULT NULL,
  `image_credit` varchar(255) DEFAULT NULL COMMENT '사진 출처',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `scale_objects_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=55 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `scale_objects`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `scale_objects` WRITE;
/*!40000 ALTER TABLE `scale_objects` DISABLE KEYS */;
INSERT INTO `scale_objects` VALUES
(1,'쿼크',1e-18,-18,1,'⚛️','양성자와 중성자를 이루는 기본 입자예요. 지금까지의 실험으로는 더 작은 구조가 발견되지 않았고, 크기는 약 10⁻¹⁸ m 이하로 추정돼요.',NULL,NULL,'2026-11-26 08:39:30'),
(2,'양성자',0.0000000000000017,-14.769551078621726,1,'🔴','원자핵을 이루는 입자로, 쿼크 세 개가 모여 만들어져요. 지름은 약 1.7펨토미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(3,'수소 원자',0.000000000106,-9.97469413473523,1,'⚛️','가장 작고 가벼운 원자예요. 전자 구름까지 포함한 지름이 약 0.1나노미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(4,'DNA',0.000000002,-8.698970004336019,1,'🧬','유전 정보를 담은 이중나선 분자예요. 폭은 약 2나노미터지만, 사람 세포 하나의 DNA를 풀어 늘어놓으면 길이가 약 2미터나 돼요.','https://commons.wikimedia.org/wiki/Special:FilePath/DNA_double_helix.svg?width=600','Wikimedia Commons: DNA double helix.svg','2026-11-26 08:39:30'),
(5,'코로나바이러스',0.0000001,-7,2,'🦠','지름 약 100나노미터의 바이러스예요. 스스로 증식하지 못하고 숙주 세포 안에서 복제돼요.',NULL,NULL,'2026-11-26 08:39:30'),
(6,'적혈구',0.000007,-5.154901959985743,2,'🩸','몸 구석구석으로 산소를 나르는 혈액 세포예요. 지름은 약 7마이크로미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(7,'개미',0.005,-2.3010299956639813,2,'🐜','몸길이가 수 밀리미터인 곤충이에요. 종에 따라 크기가 달라서 여기서는 약 5밀리미터로 잡았어요.',NULL,NULL,'2026-11-26 08:39:30'),
(8,'게',0.2,-0.6989700043360187,2,'🦀','단단한 껍데기와 집게발을 가진 갑각류예요. 종마다 크기가 달라서 여기서는 약 20센티미터로 잡았어요.',NULL,NULL,'2026-11-26 08:39:30'),
(9,'사람',1.7,0.2304489213782739,2,'🧍','성인의 평균 키는 약 1.7미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(10,'기린',5.5,0.7403626894942439,2,'🦒','육지에서 가장 키가 큰 동물이에요. 키는 약 5~5.5미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(11,'대왕고래',30,1.4771212547196624,2,'🐋','지금까지 알려진 가장 큰 동물이에요. 몸길이는 최대 약 30미터에 이르러요.',NULL,NULL,'2026-11-26 08:39:30'),
(12,'에펠탑',330,2.5185139398778875,3,'🗼','프랑스 파리의 철탑이에요. 안테나를 포함한 높이는 약 330미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(13,'에베레스트산',8849,3.9468941951023266,3,'🏔️','해발 약 8,849미터로, 해발 고도가 가장 높은 산이에요.',NULL,NULL,'2026-11-26 08:39:30'),
(14,'안데스 산맥',7000000,6.845098040014257,3,'⛰️','남아메리카 서쪽을 따라 약 7,000킬로미터 이어진, 세계에서 가장 긴 산맥이에요.',NULL,NULL,'2026-11-26 08:39:30'),
(15,'지구',12742000,7.1052376007460225,4,'🌍','지름은 약 12,742킬로미터예요. 지금까지 알려진, 생명이 사는 유일한 행성이에요.',NULL,NULL,'2026-11-26 08:39:30'),
(16,'태양',1390000000,9.143014800254095,4,'☀️','지름이 약 139만 킬로미터로, 지구를 약 109개 늘어놓은 크기예요.',NULL,NULL,'2026-11-26 08:39:30'),
(17,'태양계',9000000000000,12.954242509439325,4,'🪐','해왕성 궤도를 기준으로 한 지름이 약 90억 킬로미터예요. 빛이 가로지르는 데 약 8시간이 걸려요.',NULL,NULL,'2026-11-26 08:39:30'),
(18,'오리온 대성운',2.27e17,17.356025857193124,4,'🌌','약 1,300광년 거리에 있는 별 탄생 구역이에요. 지름은 약 24광년이에요.',NULL,NULL,'2026-11-26 08:39:30'),
(19,'은하수',9.46e20,20.975891136401792,4,'🌌','태양계가 속한 우리 은하예요. 지름은 약 10만 광년이고, 수천억 개의 별이 있어요.',NULL,NULL,'2026-11-26 08:39:30'),
(20,'관측 가능한 우주',8.8e26,26.94448267215017,4,'🔭','지름이 약 930억 광년으로 추정되는, 우리가 볼 수 있는 우주의 범위예요.',NULL,NULL,'2026-11-26 08:39:30'),
(21,'물 분자',0.000000000275,-9.560667306169737,1,'💧','수소 원자 둘과 산소 원자 하나로 이루어진 분자예요. 크기는 약 0.3나노미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(22,'리보솜',0.000000025,-7.6020599913279625,1,'⚙️','세포 안에서 단백질을 만드는 아주 작은 공장이에요. 지름은 약 25나노미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(23,'미토콘드리아',0.000001,-6,1,'🔋','세포가 쓸 에너지를 만들어 주는 소기관이에요. 길이는 약 1마이크로미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(24,'대장균',0.000002,-5.698970004336019,2,'🦠','사람 장 속에 사는 대표적인 세균이에요. 길이는 약 2마이크로미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(25,'사람 세포',0.00002,-4.698970004336019,2,'🔬','사람 몸을 이루는 세포 하나예요. 종류마다 다르지만 보통 지름이 수십 마이크로미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(26,'머리카락 굵기',0.00007,-4.154901959985743,2,'〰️','사람 머리카락 한 올의 굵기는 약 70마이크로미터예요. 사람마다 꽤 달라요.',NULL,NULL,'2026-11-26 08:39:30'),
(27,'꿀벌',0.015,-1.8239087409443189,2,'🐝','몸길이가 약 1.5센티미터인 곤충이에요.',NULL,NULL,'2026-11-26 08:39:30'),
(28,'생쥐',0.08,-1.0969100130080565,2,'🐭','몸길이가 약 8센티미터인 작은 설치류예요. 꼬리는 빼고 잰 길이예요.',NULL,NULL,'2026-11-26 08:39:30'),
(29,'고양이',0.46,-0.3372421683184259,2,'🐈','집고양이의 몸길이는 꼬리를 빼고 약 46센티미터예요.','https://commons.wikimedia.org/wiki/Special:FilePath/Exotic_cat_transparent.png?width=600','Wikimedia Commons: Exotic cat transparent.png','2026-11-26 08:39:30'),
(30,'해바라기',2,0.3010299956639812,2,'🌻','키가 약 2미터까지 자라는 식물이에요. 큰 것은 3미터를 넘기도 해요.',NULL,NULL,'2026-11-26 08:39:30'),
(31,'코끼리',3.2,0.505149978319906,2,'🐘','육지에서 가장 큰 동물이에요. 아프리카코끼리의 어깨높이는 약 3.2미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(32,'티라노사우루스 렉스',12.3,1.089905111439398,2,'🦖','약 6,600만 년 전에 살았던 육식 공룡이에요. 몸길이는 약 12미터로 추정돼요.',NULL,NULL,'2026-11-26 08:39:30'),
(33,'사와로 선인장',12,1.0791812460476249,2,'🌵','미국 애리조나 사막에서 자라는 선인장이에요. 다 자라면 높이가 10미터를 넘기도 해요.',NULL,NULL,'2026-11-26 08:39:30'),
(34,'참나무',20,1.3010299956639813,2,'🌳','오래 자란 참나무는 높이가 20미터쯤 돼요.',NULL,NULL,'2026-11-26 08:39:30'),
(35,'자이언트 세쿼이아',84,1.9242792860618816,2,'🌲','미국 캘리포니아에 사는, 부피로 가장 큰 나무 종류예요. 가장 유명한 나무는 높이가 약 84미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(36,'축구공',0.22,-0.6575773191777937,5,'⚽','지름이 약 22센티미터인 공이에요.',NULL,NULL,'2026-11-26 08:39:30'),
(37,'자동차',4.5,0.6532125137753437,5,'🚗','승용차의 길이는 약 4.5미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(38,'아폴로 달 착륙선',7,0.8450980400142568,5,'🛰️','아폴로 우주비행사를 달 표면에 내려 준 착륙선이에요. 높이는 약 7미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(39,'보잉 747',71,1.8512583487190752,5,'✈️','대형 여객기예요. 747-400 기준으로 길이가 약 71미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(40,'미식축구장',110,2.041392685158225,5,'🏟️','엔드존을 포함한 길이가 약 110미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(41,'자유의 여신상',93,1.968482948553935,5,'🗽','미국 뉴욕에 있는 동상이에요. 받침대 바닥에서 횃불까지 약 93미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(42,'새턴 V',111,2.0453229787866576,5,'🚀','아폴로 계획에서 사람을 달로 보낸 로켓이에요. 높이는 약 111미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(43,'타이타닉',269,2.429752280002408,5,'🚢','1912년에 침몰한 여객선이에요. 길이는 약 269미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(44,'롯데월드타워',555,2.7442929831226763,5,'🏢','서울 잠실에 있는 초고층 건물이에요. 높이는 약 555미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(45,'부르즈 칼리파',828,2.9180303367848803,5,'🏙️','두바이에 있는 초고층 건물로, 높이 828미터로 오랫동안 세계에서 가장 높은 건물이었어요.',NULL,NULL,'2026-11-26 08:39:30'),
(46,'한라산',1947,3.2893659515200318,3,'🌋','제주도 한가운데 있는, 대한민국에서 가장 높은 산이에요. 높이는 1,947미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(47,'제주도',73000,4.863322860120456,3,'🏝️','동서로 약 73킬로미터 뻗은, 우리나라에서 가장 큰 섬이에요.',NULL,NULL,'2026-11-26 08:39:30'),
(48,'한반도',1100000,6.041392685158225,3,'🗺️','남북으로 약 1,100킬로미터 길이의 반도예요.',NULL,NULL,'2026-11-26 08:39:30'),
(49,'달',3474000,6.540829814111079,4,'🌕','지구의 하나뿐인 자연 위성이에요. 지름은 약 3,474킬로미터로 지구의 4분의 1쯤이에요.',NULL,NULL,'2026-11-26 08:39:30'),
(50,'목성',143000000,8.155336037465062,4,'🪐','태양계에서 가장 큰 행성이에요. 지름은 약 14만 3천 킬로미터로 지구의 약 11배예요.','https://commons.wikimedia.org/wiki/Special:FilePath/Jupiter_(transparent).png?width=600','Wikimedia Commons: Jupiter (transparent).png','2026-11-26 08:39:30'),
(51,'베텔게우스',1100000000000,12.041392685158225,4,'⭐','오리온자리의 붉은 초거성이에요. 지름은 태양의 약 800배로 추정돼요.',NULL,NULL,'2026-11-26 08:39:30'),
(52,'1광년',9.46e15,15.975891136401792,4,'💡','빛이 진공에서 1년 동안 가는 거리예요. 약 9조 4,600억 킬로미터예요.',NULL,NULL,'2026-11-26 08:39:30'),
(53,'안드로메다 은하',2.1e21,21.32221929473392,4,'🌌','우리 은하에서 가장 가까운 큰 은하예요. 지름은 약 22만 광년이에요.',NULL,NULL,'2026-11-26 08:39:30'),
(54,'라니아케아 초은하단',4.9e24,24.690196080028514,4,'🌌','우리 은하가 속한 거대한 은하 집단이에요. 지름은 약 5억 광년이에요.',NULL,NULL,'2026-11-26 08:39:30');
/*!40000 ALTER TABLE `scale_objects` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*M!100616 SET NOTE_VERBOSITY=@OLD_NOTE_VERBOSITY */;

-- Dump completed on 2026-11-26 19:28:12
