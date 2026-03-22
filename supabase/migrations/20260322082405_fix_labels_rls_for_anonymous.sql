/*
  # ラベルテーブルのRLSポリシー修正

  1. 変更内容
    - 既存の認証済みユーザー専用ポリシーを削除
    - 匿名ユーザーも含めてすべてのユーザーがラベルを閲覧・作成・更新・削除できるようにポリシーを再作成

  2. セキュリティに関する注記
    - このアプリは認証なしで使用されるため、すべてのユーザーにアクセスを許可
*/

-- 既存のポリシーを削除
DROP POLICY IF EXISTS "Authenticated users can view labels" ON labels;
DROP POLICY IF EXISTS "Authenticated users can create labels" ON labels;
DROP POLICY IF EXISTS "Authenticated users can update labels" ON labels;
DROP POLICY IF EXISTS "Authenticated users can delete labels" ON labels;

-- 匿名ユーザーを含むすべてのユーザーがアクセスできるポリシーを作成
CREATE POLICY "Anyone can view labels"
  ON labels FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create labels"
  ON labels FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update labels"
  ON labels FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete labels"
  ON labels FOR DELETE
  USING (true);
