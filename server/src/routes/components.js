const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { category, brand, min_price, max_price, sort } = req.query;
    let query = 'SELECT * FROM components WHERE 1=1';
    const params = [];

    if (category) {
      params.push(category);
      query += ` AND category = $${params.length}`;
    }
    if (brand) {
      params.push(brand);
      query += ` AND brand = $${params.length}`;
    }
    if (min_price) {
      params.push(parseFloat(min_price));
      query += ` AND price >= $${params.length}`;
    }
    if (max_price) {
      params.push(parseFloat(max_price));
      query += ` AND price <= $${params.length}`;
    }

    if (sort === 'price_asc') query += ' ORDER BY price ASC';
    else if (sort === 'price_desc') query += ' ORDER BY price DESC';
    else if (sort === 'performance') query += ' ORDER BY performance_score DESC';
    else query += ' ORDER BY category, performance_score DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Get components error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/categories', async (_req, res) => {
  try {
    const result = await pool.query('SELECT DISTINCT category FROM components ORDER BY category');
    res.json(result.rows.map(r => r.category));
  } catch (err) {
    console.error('Get categories error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM components WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Component not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Get component error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
