const express = require('express');
const router = express.Router();
const { 
    createDrawingspecificFile,
    getDrawingspecificfiles,
    getDrawingspecificfile,
    uploadDrawingMiddleware,
    updateDrawingspecificFile,
    getDrawingspecificfilesvycompactno
} =  require("../controller/Drawingspecificfilecontroller");

router.get('/drawingspecificbycompactno', getDrawingspecificfilesvycompactno);
router.get('/drawingspecific', getDrawingspecificfiles);
router.post('/drawingspecific/create', uploadDrawingMiddleware, createDrawingspecificFile);
router.put('/drawingspecific/update/:id', uploadDrawingMiddleware, updateDrawingspecificFile);
router.get('/drawingspecific/:id', getDrawingspecificfile);




module.exports = router;