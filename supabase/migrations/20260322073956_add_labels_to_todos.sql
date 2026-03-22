/*
  # Todosテーブルにラベル機能を追加

  1. 新規カラム
    - `label` (text) - ラベル名（「仕事」「個人」「家事」など）
    - `label_color` (text) - ラベルの色（HEXカラーコード）

  2. 詳細
    - labelはデフォルト値なし（オプショナル）
    - label_colorもデフォルト値なし（オプショナル）
    - 既存データは影響を受けない

  3. セキュリティ
    - RLSポリシーは既存のものを継続使用
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'todos' AND column_name = 'label'
  ) THEN
    ALTER TABLE todos ADD COLUMN label text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'todos' AND column_name = 'label_color'
  ) THEN
    ALTER TABLE todos ADD COLUMN label_color text;
  END IF;
END $$;
