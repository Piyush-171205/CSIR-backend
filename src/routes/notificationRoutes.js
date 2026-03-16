import express from 'express';

const router = express.Router();

router.all('*', (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Notification routes not implemented in this build'
  });
});

export default router;
