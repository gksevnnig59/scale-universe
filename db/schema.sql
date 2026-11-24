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
  (1, '미시 세계'), (2, '생물'), (3, '지형·건축'), (4, '천체');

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
