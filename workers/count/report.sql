-- Last seven completed UTC days. Rates are page loads with an action, not customers or sales.
WITH weekly AS (
 SELECT page, action, SUM(n) AS loads
 FROM totals
 WHERE day>=date('now','-7 days') AND day<date('now')
 GROUP BY page,action
)
SELECT a.page,a.action,a.loads,v.loads AS page_loads,
 CASE WHEN v.loads>=20 AND a.loads<=v.loads THEN ROUND(100.0*a.loads/v.loads,1) END AS pct_of_loads
FROM weekly a LEFT JOIN weekly v ON a.page=v.page AND v.action='view'
WHERE a.action<>'view'
ORDER BY a.page,a.loads DESC;
