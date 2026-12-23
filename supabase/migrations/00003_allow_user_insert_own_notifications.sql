
-- Allow users to insert notifications for themselves (needed for auto-seed)
-- AND allow service role / admin to insert for any user
CREATE POLICY "users_can_insert_own_notifications"
  ON notifications
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);
