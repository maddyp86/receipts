-- Close the 119th Congress's unfinished bills. Run ONCE, on or after 3 Jan 2027,
-- with Matt's yes. Not before: until then they are still alive.
--
-- Why: from 3 Jan the scraper collects the current congress only
-- (docs/v2/scraper-congress-120.patch), so 119th bill files stop changing and
-- the sponsorships workflow never re-reads them. Build Bills is what would have
-- turned an ACTIVE 119th bill into DIED_AT_<stage> (sb_build.js: congress older
-- than the current one, not enacted, vetoed, failed, killed or agreed to), so
-- without this step ~919 dead bills read as still active. This writes exactly
-- that outcome, nothing else.
--
-- 1. Preview (13 Dec 2026: 919 ACTIVE of 1,184 119th bills).
SELECT progress_stage, count(*) AS bills
  FROM core.bills
 WHERE bill_id LIKE '%-119' AND progress_outcome = 'ACTIVE'
 GROUP BY 1 ORDER BY 2 DESC;

-- 2. Write.
BEGIN;
UPDATE core.bills
   SET progress_outcome = 'DIED_AT_' || progress_stage,
       progress_checked_at = now(),
       updated_at = now()
 WHERE bill_id LIKE '%-119'
   AND progress_outcome = 'ACTIVE'
   AND progress_stage IS NOT NULL
   AND current_date >= DATE '2027-01-03';
-- Expect the preview's total. Then COMMIT; (or ROLLBACK;).
