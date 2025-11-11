-- Use this script to toggle waitlist mode on/off
-- Set to 'true' to enable waitlist mode, 'false' to show full landing page

UPDATE app_settings 
SET value = 'false', updated_at = CURRENT_TIMESTAMP
WHERE key = 'waitlist_mode';

-- To enable waitlist mode, change 'false' to 'true':
-- UPDATE app_settings 
-- SET value = 'true', updated_at = CURRENT_TIMESTAMP
-- WHERE key = 'waitlist_mode';
