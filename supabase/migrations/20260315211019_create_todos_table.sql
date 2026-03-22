/*
  # Todoリストテーブルの作成

  1. 新規テーブル
    - `todos`
      - `id` (uuid, primary key) - 一意のID
      - `title` (text) - タイトル
      - `content` (text) - 内容
      - `due_date` (date) - 期日
      - `completed` (boolean) - 完了フラグ
      - `created_at` (timestamptz) - 作成日時
      - `updated_at` (timestamptz) - 更新日時

  2. セキュリティ
    - todosテーブルでRLSを有効化
    - 誰でも閲覧・作成・更新・削除できるポリシーを追加（シンプルなデモアプリのため）
*/

CREATE TABLE IF NOT EXISTS todos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text DEFAULT '',
  due_date date,
  completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE todos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view todos"
  ON todos FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert todos"
  ON todos FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update todos"
  ON todos FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete todos"
  ON todos FOR DELETE
  USING (true);