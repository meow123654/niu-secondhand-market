ALTER TABLE messages ADD COLUMN buyer_id TEXT;

CREATE INDEX IF NOT EXISTS messages_by_buyer_time
  ON messages(product_id, buyer_id, created_at, id);

UPDATE messages
SET buyer_id = trim(sender_id)
WHERE trim(sender_id) <> '' AND EXISTS (
  SELECT 1 FROM products p
  WHERE p.id = messages.product_id
    AND trim(p.ownerId) <> '' AND trim(p.ownerId) <> trim(messages.sender_id)
);

WITH sole_buyers AS (
  SELECT product_id, MIN(buyer_id) AS buyer_id
  FROM messages
  WHERE buyer_id IS NOT NULL
  GROUP BY product_id
  HAVING COUNT(DISTINCT buyer_id) = 1
)
UPDATE messages
SET buyer_id = (
  SELECT buyer_id FROM sole_buyers WHERE product_id = messages.product_id
)
WHERE buyer_id IS NULL AND EXISTS (
  SELECT 1 FROM products p
  WHERE p.id = messages.product_id AND trim(p.ownerId) = trim(messages.sender_id)
);
