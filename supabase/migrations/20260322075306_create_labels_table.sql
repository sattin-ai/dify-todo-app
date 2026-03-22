/*
  # ラベル管理テーブルの作成

  1. 新規テーブル
    - `labels`
      - `id` (uuid, primary key) - ラベルID
      - `name` (text, unique) - ラベル名
      - `color` (text) - カラーコード（HEX形式）
      - `created_at` (timestamptz) - 作成日時

  2. 既存テーブルの変更
    - `todos`テーブルの`label`カラムを削除
    - `todos`テーブルの`label_color`カラムを削除
    - `label_id`カラムを追加し、`labels`テーブルへの外部キー制約を設定

  3. セキュリティ
    - `labels`テーブルにRLSを有効化
    - 認証済みユーザーがラベルを閲覧・作成・更新・削除できるポリシーを追加
*/

-- labelsテーブルを作成
CREATE TABLE IF NOT EXISTS labels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  color text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- RLSを有効化
ALTER TABLE labels ENABLE ROW LEVEL SECURITY;

-- ポリシーを作成
CREATE POLICY "Authenticated users can view labels"
  ON labels FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create labels"
  ON labels FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update labels"
  ON labels FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete labels"
  ON labels FOR DELETE
  TO authenticated
  USING (true);

-- todosテーブルを更新
DO $$
BEGIN
  -- label_idカラムを追加（まだ存在しない場合）
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'todos' AND column_name = 'label_id'
  ) THEN
    ALTER TABLE todos ADD COLUMN label_id uuid REFERENCES labels(id) ON DELETE SET NULL;
  END IF;

  -- 古いlabelカラムを削除（存在する場合）
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'todos' AND column_name = 'label'
  ) THEN
    ALTER TABLE todos DROP COLUMN label;
  END IF;

  -- 古いlabel_colorカラムを削除（存在する場合）
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'todos' AND column_name = 'label_color'
  ) THEN
    ALTER TABLE todos DROP COLUMN label_color;
  END IF;
END $$;

-- デフォルトラベルを挿入
INSERT INTO labels (name, color) VALUES
  ('仕事', '#3B82F6'),
  ('個人', '#10B981'),
  ('家事', '#F59E0B')
ON CONFLICT (name) DO NOTHING;
