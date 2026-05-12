const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../db/pool');
const authMiddleware = require('../middleware/auth');
const { analyzePerformance } = require('../utils/performance');

const router = express.Router();

async function enrichBuildComponents(componentIds) {
  const enriched = {};
  for (const [category, compId] of Object.entries(componentIds)) {
    if (compId) {
      const result = await pool.query('SELECT * FROM components WHERE id = $1', [compId]);
      if (result.rows.length > 0) {
        enriched[category] = result.rows[0];
      }
    }
  }
  return enriched;
}

router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM builds WHERE user_id = $1 ORDER BY updated_at DESC',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Get builds error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', authMiddleware, [
  body('name').trim().isLength({ min: 1, max: 200 }).withMessage('Build name is required'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { name, description, components: componentIds } = req.body;

    const enrichedComponents = await enrichBuildComponents(componentIds || {});
    const analysis = analyzePerformance(enrichedComponents);

    let totalPrice = 0;
    for (const comp of Object.values(enrichedComponents)) {
      totalPrice += parseFloat(comp.price);
    }

    const result = await pool.query(
      `INSERT INTO builds (user_id, name, description, components, total_price, performance_score, bottleneck_analysis)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [req.user.id, name, description || '', JSON.stringify(componentIds || {}), totalPrice, analysis.overallScore, JSON.stringify(analysis)]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Create build error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM builds WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Build not found' });

    const build = result.rows[0];
    const componentIds = typeof build.components === 'string' ? JSON.parse(build.components) : build.components;
    const enrichedComponents = await enrichBuildComponents(componentIds);
    const analysis = analyzePerformance(enrichedComponents);

    res.json({ ...build, enrichedComponents, analysis });
  } catch (err) {
    console.error('Get build error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:id', authMiddleware, [
  body('name').optional().trim().isLength({ min: 1, max: 200 }),
], async (req, res) => {
  try {
    const existing = await pool.query(
      'SELECT * FROM builds WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (existing.rows.length === 0) return res.status(404).json({ error: 'Build not found' });

    const { name, description, components: componentIds } = req.body;
    const updatedComponents = componentIds || existing.rows[0].components;
    const enrichedComponents = await enrichBuildComponents(
      typeof updatedComponents === 'string' ? JSON.parse(updatedComponents) : updatedComponents
    );
    const analysis = analyzePerformance(enrichedComponents);

    let totalPrice = 0;
    for (const comp of Object.values(enrichedComponents)) {
      totalPrice += parseFloat(comp.price);
    }

    const result = await pool.query(
      `UPDATE builds SET name = $1, description = $2, components = $3, total_price = $4,
       performance_score = $5, bottleneck_analysis = $6, updated_at = NOW()
       WHERE id = $7 AND user_id = $8 RETURNING *`,
      [
        name || existing.rows[0].name,
        description !== undefined ? description : existing.rows[0].description,
        JSON.stringify(typeof updatedComponents === 'string' ? JSON.parse(updatedComponents) : updatedComponents),
        totalPrice,
        analysis.overallScore,
        JSON.stringify(analysis),
        req.params.id,
        req.user.id,
      ]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Update build error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM builds WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Build not found' });
    res.json({ message: 'Build deleted' });
  } catch (err) {
    console.error('Delete build error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/compare', authMiddleware, async (req, res) => {
  try {
    const { buildIds } = req.body;
    if (!buildIds || buildIds.length < 2) {
      return res.status(400).json({ error: 'Provide at least 2 build IDs to compare' });
    }

    const builds = [];
    for (const id of buildIds.slice(0, 4)) {
      const result = await pool.query(
        'SELECT * FROM builds WHERE id = $1 AND user_id = $2',
        [id, req.user.id]
      );
      if (result.rows.length > 0) {
        const build = result.rows[0];
        const componentIds = typeof build.components === 'string' ? JSON.parse(build.components) : build.components;
        const enrichedComponents = await enrichBuildComponents(componentIds);
        const analysis = analyzePerformance(enrichedComponents);
        builds.push({ ...build, enrichedComponents, analysis });
      }
    }

    if (builds.length < 2) {
      return res.status(400).json({ error: 'At least 2 valid builds are required' });
    }

    res.json({ builds });
  } catch (err) {
    console.error('Compare builds error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/analyze', async (req, res) => {
  try {
    const { components: componentIds } = req.body;
    if (!componentIds) {
      return res.status(400).json({ error: 'Components required' });
    }

    const enrichedComponents = await enrichBuildComponents(componentIds);
    const analysis = analyzePerformance(enrichedComponents);

    let totalPrice = 0;
    for (const comp of Object.values(enrichedComponents)) {
      totalPrice += parseFloat(comp.price);
    }

    res.json({ analysis, totalPrice, components: enrichedComponents });
  } catch (err) {
    console.error('Analyze error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
