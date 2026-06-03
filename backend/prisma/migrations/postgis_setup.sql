-- PostGIS location column for facilities
ALTER TABLE facilities ADD COLUMN IF NOT EXISTS location geography(Point, 4326);

CREATE OR REPLACE FUNCTION sync_facility_location()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.latitude IS NOT NULL AND NEW.longitude IS NOT NULL THEN
    NEW.location := ST_SetSRID(ST_MakePoint(NEW.longitude::float, NEW.latitude::float), 4326)::geography;
  ELSE
    NEW.location := NULL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS facility_location_sync ON facilities;
CREATE TRIGGER facility_location_sync
  BEFORE INSERT OR UPDATE OF latitude, longitude ON facilities
  FOR EACH ROW EXECUTE FUNCTION sync_facility_location();

CREATE INDEX IF NOT EXISTS facilities_location_idx ON facilities USING GIST (location);

CREATE INDEX IF NOT EXISTS facilities_search_idx ON facilities
  USING GIN (to_tsvector('simple', coalesce(name, '') || ' ' || coalesce(address_line, '') || ' ' || coalesce(code, '')));
