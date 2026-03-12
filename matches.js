const express = require('express');
const router = express.Router();
const matchController = require('../controllers/matchController');

router.get('/', matchController.getAllMatches);
router.post('/', matchController.createMatch);
router.get('/:id', matchController.getMatch);
router.post('/:id/toss', matchController.recordToss);
router.post('/:id/init-innings', matchController.initInnings);
router.post('/:id/ball', matchController.recordBall);
router.post('/:id/end-innings', matchController.endInnings);
router.post('/:id/end-match', matchController.endMatch);

module.exports = router;
