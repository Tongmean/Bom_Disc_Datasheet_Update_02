const express = require('express');
const router = express.Router();
const { getBoms,getBom, postBom, updateBom, postMultipleBom, deleteBom } =  require("../controller/Bomcontroller");

router.get('/',getBoms);
router.get('/:id',getBom);
router.post('/create', postBom);
router.post('/createmultiple', postMultipleBom);
router.put('/update/:id', updateBom);
router.delete('/delete/:id', deleteBom);

module.exports = router;