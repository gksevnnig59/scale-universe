-- 실행: mariadb -u webuser -p webdb < db/schema.sql
-- 주의: 다시 실행하면 두 테이블이 초기화돼요.
DROP TABLE IF EXISTS scale_objects;
DROP TABLE IF EXISTS categories;

CREATE TABLE categories (
  id   INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE scale_objects (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  name_ko      VARCHAR(100) NOT NULL,
  size_m       DOUBLE NOT NULL COMMENT '크기(미터)',
  size_exp     DOUBLE GENERATED ALWAYS AS (LOG10(size_m)) STORED COMMENT '크기의 log10 값(자동 계산)',
  category_id  INT NOT NULL,
  emoji        VARCHAR(8) NULL COMMENT '이미지가 없을 때 대신 보여줄 이모지',
  description  TEXT NOT NULL,
  image_path   VARCHAR(255) NULL,
  image_credit VARCHAR(255) NULL COMMENT '사진 출처',
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO categories (id, name) VALUES
  (1, '미시 세계'), (2, '생물'), (3, '지형·건축'), (4, '천체'), (5, '인공물');

INSERT INTO scale_objects (name_ko, size_m, category_id, emoji, description, image_path) VALUES
('쿼크', 1e-18, 1, '⚛️', '양성자와 중성자를 이루는 기본 입자예요. 지금까지의 실험으로는 더 작은 구조가 발견되지 않았고, 크기는 약 10⁻¹⁸ m 이하로 추정돼요.', '/images/quark.png'),
('양성자', 1.7e-15, 1, '🔴', '원자핵을 이루는 입자로, 쿼크 세 개가 모여 만들어져요. 지름은 약 1.7펨토미터예요.', '/images/proton.png'),
('수소 원자', 1.06e-10, 1, '⚛️', '가장 작고 가벼운 원자예요. 전자 구름까지 포함한 지름이 약 0.1나노미터예요.', '/images/hydrogen.png'),
('DNA', 2e-9, 1, '🧬', '유전 정보를 담은 이중나선 분자예요. 폭은 약 2나노미터지만, 사람 세포 하나의 DNA를 풀어 늘어놓으면 길이가 약 2미터나 돼요.', '/images/dna.png'),
('코로나바이러스', 1e-7, 2, '🦠', '지름 약 100나노미터의 바이러스예요. 스스로 증식하지 못하고 숙주 세포 안에서 복제돼요.', '/images/coronavirus.png'),
('적혈구', 7e-6, 2, '🩸', '몸 구석구석으로 산소를 나르는 혈액 세포예요. 지름은 약 7마이크로미터예요.', '/images/red-blood-cell.png'),
('개미', 5e-3, 2, '🐜', '몸길이가 수 밀리미터인 곤충이에요. 종에 따라 크기가 달라서 여기서는 약 5밀리미터로 잡았어요.', '/images/ant.png'),
('게', 0.2, 2, '🦀', '단단한 껍데기와 집게발을 가진 갑각류예요. 종마다 크기가 달라서 여기서는 약 20센티미터로 잡았어요.', '/images/crab.png'),
('사람', 1.7, 2, '🧍', '성인의 평균 키는 약 1.7미터예요.', '/images/human.png'),
('기린', 5.5, 2, '🦒', '육지에서 가장 키가 큰 동물이에요. 키는 약 5~5.5미터예요.', '/images/giraffe.png'),
('대왕고래', 30, 2, '🐋', '지금까지 알려진 가장 큰 동물이에요. 몸길이는 최대 약 30미터에 이르러요.', '/images/blue-whale.png'),
('에펠탑', 330, 3, '🗼', '프랑스 파리의 철탑이에요. 안테나를 포함한 높이는 약 330미터예요.', '/images/eiffel-tower.png'),
('에베레스트산', 8849, 3, '🏔️', '해발 약 8,849미터로, 해발 고도가 가장 높은 산이에요.', '/images/everest.png'),
('안데스 산맥', 7e6, 3, '⛰️', '남아메리카 서쪽을 따라 약 7,000킬로미터 이어진, 세계에서 가장 긴 산맥이에요.', '/images/andes.png'),
('지구', 1.2742e7, 4, '🌍', '지름은 약 12,742킬로미터예요. 지금까지 알려진, 생명이 사는 유일한 행성이에요.', '/images/earth.png'),
('태양', 1.39e9, 4, '☀️', '지름이 약 139만 킬로미터로, 지구를 약 109개 늘어놓은 크기예요.', '/images/sun.png'),
('태양계', 9e12, 4, '🪐', '해왕성 궤도를 기준으로 한 지름이 약 90억 킬로미터예요. 빛이 가로지르는 데 약 8시간이 걸려요.', '/images/solar-system.png'),
('오리온 대성운', 2.27e17, 4, '🌌', '약 1,300광년 거리에 있는 별 탄생 구역이에요. 지름은 약 24광년이에요.', '/images/orion-nebula.png'),
('은하수', 9.46e20, 4, '🌌', '태양계가 속한 우리 은하예요. 지름은 약 10만 광년이고, 수천억 개의 별이 있어요.', '/images/milky-way.png'),
('관측 가능한 우주', 8.8e26, 4, '🔭', '지름이 약 930억 광년으로 추정되는, 우리가 볼 수 있는 우주의 범위예요.', '/images/universe.png');

-- ----- 주변에 함께 보일 항목들 -----
INSERT INTO scale_objects (name_ko, size_m, category_id, emoji, description, image_path) VALUES
('물 분자', 2.75e-10, 1, '💧', '수소 원자 둘과 산소 원자 하나로 이루어진 분자예요. 크기는 약 0.3나노미터예요.', '/images/water-molecule.png'),
('리보솜', 2.5e-8, 1, '⚙️', '세포 안에서 단백질을 만드는 아주 작은 공장이에요. 지름은 약 25나노미터예요.', '/images/ribosome.png'),
('미토콘드리아', 1e-6, 1, '🔋', '세포가 쓸 에너지를 만들어 주는 소기관이에요. 길이는 약 1마이크로미터예요.', '/images/mitochondria.png'),
('대장균', 2e-6, 2, '🦠', '사람 장 속에 사는 대표적인 세균이에요. 길이는 약 2마이크로미터예요.', '/images/e-coli.png'),
('사람 세포', 2e-5, 2, '🔬', '사람 몸을 이루는 세포 하나예요. 종류마다 다르지만 보통 지름이 수십 마이크로미터예요.', '/images/human-cell.png'),
('머리카락 굵기', 7e-5, 2, '〰️', '사람 머리카락 한 올의 굵기는 약 70마이크로미터예요. 사람마다 꽤 달라요.', '/images/hair.png'),
('꿀벌', 1.5e-2, 2, '🐝', '몸길이가 약 1.5센티미터인 곤충이에요.', '/images/honeybee.png'),
('생쥐', 0.08, 2, '🐭', '몸길이가 약 8센티미터인 작은 설치류예요. 꼬리는 빼고 잰 길이예요.', '/images/mouse.png'),
('고양이', 0.46, 2, '🐈', '집고양이의 몸길이는 꼬리를 빼고 약 46센티미터예요.', '/images/cat.png'),
('해바라기', 2, 2, '🌻', '키가 약 2미터까지 자라는 식물이에요. 큰 것은 3미터를 넘기도 해요.', '/images/sunflower.png'),
('코끼리', 3.2, 2, '🐘', '육지에서 가장 큰 동물이에요. 아프리카코끼리의 어깨높이는 약 3.2미터예요.', '/images/elephant.png'),
('티라노사우루스 렉스', 12.3, 2, '🦖', '약 6,600만 년 전에 살았던 육식 공룡이에요. 몸길이는 약 12미터로 추정돼요.', '/images/t-rex.png'),
('사와로 선인장', 12, 2, '🌵', '미국 애리조나 사막에서 자라는 선인장이에요. 다 자라면 높이가 10미터를 넘기도 해요.', '/images/saguaro.png'),
('참나무', 20, 2, '🌳', '오래 자란 참나무는 높이가 20미터쯤 돼요.', '/images/oak.png'),
('자이언트 세쿼이아', 84, 2, '🌲', '미국 캘리포니아에 사는, 부피로 가장 큰 나무 종류예요. 가장 유명한 나무는 높이가 약 84미터예요.', '/images/sequoia.png'),
('축구공', 0.22, 5, '⚽', '지름이 약 22센티미터인 공이에요.', '/images/soccer-ball.png'),
('자동차', 4.5, 5, '🚗', '승용차의 길이는 약 4.5미터예요.', '/images/car.png'),
('아폴로 달 착륙선', 7, 5, '🛰️', '아폴로 우주비행사를 달 표면에 내려 준 착륙선이에요. 높이는 약 7미터예요.', '/images/apollo-lm.png'),
('보잉 747', 71, 5, '✈️', '대형 여객기예요. 747-400 기준으로 길이가 약 71미터예요.', '/images/boeing-747.png'),
('미식축구장', 110, 5, '🏟️', '엔드존을 포함한 길이가 약 110미터예요.', '/images/football-field.png'),
('자유의 여신상', 93, 5, '🗽', '미국 뉴욕에 있는 동상이에요. 받침대 바닥에서 횃불까지 약 93미터예요.', '/images/statue-of-liberty.png'),
('새턴 V', 111, 5, '🚀', '아폴로 계획에서 사람을 달로 보낸 로켓이에요. 높이는 약 111미터예요.', '/images/saturn-v.png'),
('타이타닉', 269, 5, '🚢', '1912년에 침몰한 여객선이에요. 길이는 약 269미터예요.', '/images/titanic.png'),
('롯데월드타워', 555, 5, '🏢', '서울 잠실에 있는 초고층 건물이에요. 높이는 약 555미터예요.', '/images/lotte-world-tower.png'),
('부르즈 칼리파', 828, 5, '🏙️', '두바이에 있는 초고층 건물로, 높이 828미터로 오랫동안 세계에서 가장 높은 건물이었어요.', '/images/burj-khalifa.png'),
('한라산', 1947, 3, '🌋', '제주도 한가운데 있는, 대한민국에서 가장 높은 산이에요. 높이는 1,947미터예요.', '/images/hallasan.png'),
('제주도', 7.3e4, 3, '🏝️', '동서로 약 73킬로미터 뻗은, 우리나라에서 가장 큰 섬이에요.', '/images/jeju.png'),
('한반도', 1.1e6, 3, '🗺️', '남북으로 약 1,100킬로미터 길이의 반도예요.', '/images/korean-peninsula.png'),
('달', 3.474e6, 4, '🌕', '지구의 하나뿐인 자연 위성이에요. 지름은 약 3,474킬로미터로 지구의 4분의 1쯤이에요.', '/images/moon.png'),
('목성', 1.43e8, 4, '🪐', '태양계에서 가장 큰 행성이에요. 지름은 약 14만 3천 킬로미터로 지구의 약 11배예요.', '/images/jupiter.png'),
('베텔게우스', 1.1e12, 4, '⭐', '오리온자리의 붉은 초거성이에요. 지름은 태양의 약 800배로 추정돼요.', '/images/betelgeuse.png'),
('1광년', 9.46e15, 4, '💡', '빛이 진공에서 1년 동안 가는 거리예요. 약 9조 4,600억 킬로미터예요.', '/images/light-year.png'),
('안드로메다 은하', 2.1e21, 4, '🌌', '우리 은하에서 가장 가까운 큰 은하예요. 지름은 약 22만 광년이에요.', '/images/andromeda.png'),
('라니아케아 초은하단', 4.9e24, 4, '🌌', '우리 은하가 속한 거대한 은하 집단이에요. 지름은 약 5억 광년이에요.', '/images/laniakea.png');

-- ----- 관리자 계정 (다시 실행해도 지워지지 않아요) -----
CREATE TABLE IF NOT EXISTS admins (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
