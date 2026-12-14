UPDATE artist SET itunes_id = NULL WHERE itunes_id !~ '^[0-9]+$';
UPDATE album SET itunes_id = NULL WHERE itunes_id !~ '^[0-9]+$';
UPDATE track SET itunes_id = NULL WHERE itunes_id !~ '^[0-9]+$';
