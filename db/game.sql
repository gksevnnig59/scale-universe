-- 우주 합치기 게임 점수 테이블
CREATE TABLE IF NOT EXISTS game_scores (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nickname   VARCHAR(20) NOT NULL,
  score      INT NOT NULL,
  max_stage  TINYINT NOT NULL DEFAULT 0 COMMENT '가장 크게 만든 행성 단계(0=수성 ~ 10=베텔게우스)',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_score (score)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
