-- Wikimedia Commons 이미지를 항목에 연결해요. (scale_objects의 다른 내용은 바뀌지 않아요)
-- 실행: mariadb -u webuser -p webdb < images.sql
-- 이미지가 안 열리는 항목은 이모지가 그대로 보여요.
SET @c = 'https://commons.wikimedia.org/wiki/Special:FilePath/';

UPDATE scale_objects SET image_path = CONCAT(@c, 'The_Earth_seen_from_Apollo_17_with_transparent_background.png?width=600'),
  image_credit = 'NASA / Wikimedia Commons' WHERE name_ko = '지구';
UPDATE scale_objects SET image_path = CONCAT(@c, 'The_Sun_by_the_Atmospheric_Imaging_Assembly_of_NASA%27s_Solar_Dynamics_Observatory_-_20100819.jpg?width=600'),
  image_credit = 'NASA SDO / Wikimedia Commons' WHERE name_ko = '태양';
UPDATE scale_objects SET image_path = CONCAT(@c, 'Jupiter_(transparent).png?width=600'),
  image_credit = 'Wikimedia Commons: Jupiter (transparent).png' WHERE name_ko = '목성';
UPDATE scale_objects SET image_path = CONCAT(@c, 'Full_moon.png?width=600'),
  image_credit = 'Wikimedia Commons: Full moon.png' WHERE name_ko = '달';
UPDATE scale_objects SET image_path = CONCAT(@c, 'Andromeda_Galaxy_(transparent_background).png?width=600'),
  image_credit = 'Wikimedia Commons: Andromeda Galaxy (transparent background).png' WHERE name_ko = '안드로메다 은하';
UPDATE scale_objects SET image_path = CONCAT(@c, 'Exotic_cat_transparent.png?width=600'),
  image_credit = 'Wikimedia Commons: Exotic cat transparent.png' WHERE name_ko = '고양이';
UPDATE scale_objects SET image_path = CONCAT(@c, 'African_Elephant_Cutout.png?width=600'),
  image_credit = 'Wikimedia Commons: African Elephant Cutout.png' WHERE name_ko = '코끼리';
UPDATE scale_objects SET image_path = CONCAT(@c, 'Giraffe_clipart.svg?width=600'),
  image_credit = 'Wikimedia Commons: Giraffe clipart.svg' WHERE name_ko = '기린';
UPDATE scale_objects SET image_path = CONCAT(@c, 'Tyrannosaurus-rex-Profile-steveoc86_(coloured)(mirror).png?width=600'),
  image_credit = 'steveoc86 / Wikimedia Commons' WHERE name_ko = '티라노사우루스 렉스';
UPDATE scale_objects SET image_path = CONCAT(@c, 'Statue_of_liberty_(transparent).png?width=600'),
  image_credit = 'Wikimedia Commons: Statue of liberty (transparent).png' WHERE name_ko = '자유의 여신상';
UPDATE scale_objects SET image_path = CONCAT(@c, 'Red_Blood_Cell_(NIH_BioArt_443).svg?width=600'),
  image_credit = 'NIH BioArt / Wikimedia Commons' WHERE name_ko = '적혈구';
UPDATE scale_objects SET image_path = CONCAT(@c, 'DNA_double_helix.svg?width=600'),
  image_credit = 'Wikimedia Commons: DNA double helix.svg' WHERE name_ko = 'DNA';
UPDATE scale_objects SET image_path = CONCAT(@c, 'Crab_Drawing.png?width=600'),
  image_credit = 'Wikimedia Commons: Crab Drawing.png' WHERE name_ko = '게';

SELECT name_ko, LEFT(image_path, 60) AS image FROM scale_objects WHERE image_path LIKE 'https://%';
