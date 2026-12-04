-- Deployment binds a dedicated Storage identity to the private bucket.
ALTER TABLE unipedia.files ADD COLUMN object_key text UNIQUE;
ALTER TABLE unipedia.files ALTER COLUMN bytes DROP NOT NULL;
CREATE FUNCTION unipedia.search_text(text) RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT trim(regexp_replace(translate(lower($1),'يىك','ییک'),'[‌[:space:]]+',' ','g'))
$$;
