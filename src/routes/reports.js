const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../middleware/auth');
const { getSessionCounts, getPopularSports, getSessionTrends } = require('../models/report');

router.get('/admin/reports', requireAdmin, async (req, res) => {
  const { startDate, endDate } = req.query;
  
  let start, end;
  if (startDate && endDate) {
    start = new Date(startDate);
    end = new Date(endDate);
  } else {
    // Default to last 30 days
    end = new Date();
    start = new Date();
    start.setDate(start.getDate() - 30);
  }
  
  try {
    const [sessionCounts, popularSports, trends] = await Promise.all([
      getSessionCounts(start, end),
      getPopularSports(start, end),
      getSessionTrends(start, end)
    ]);
    
    res.render('reports/index', {
      sessionCounts,
      popularSports,
      trends,
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('reports/index', { 
      error: 'Failed to generate reports',
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0]
    });
  }
});

module.exports = router;
