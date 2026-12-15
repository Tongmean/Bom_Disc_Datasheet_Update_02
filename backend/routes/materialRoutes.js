const express = require('express');
const router = express.Router();
const { 
    getMaterials,
    getMaterial,
    postMaterial,
    updateMaterial,
    uploadMaterialMiddleware,
    deleteMaterial,
    deleteMultipleMaterial,
    postMultipleMaterial

} =  require("../controller/Materialcontroller");


router.get('/', getMaterials);
router.get('/:id', getMaterial);
router.post('/create',uploadMaterialMiddleware, postMaterial);
router.put('/update/:id',uploadMaterialMiddleware, updateMaterial);
router.delete('/delete/:id', deleteMaterial);
router.post('/createmultiple', postMultipleMaterial);
router.post('/deletemultiple', deleteMultipleMaterial);



module.exports = router;