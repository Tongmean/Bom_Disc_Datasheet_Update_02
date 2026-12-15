const express = require('express');
const router = express.Router();
const { getBoms,getBom, postBom, updateBom, postMultipleBom, deleteBom , updateMultiplebomController, updateCheckStatusController} =  require("../controller/Bomcontroller");
const {
    getValuebypartno,
    getDropdownBom
} = require('../controller/Bom_V2_controller')
router.get('/',getBoms);
router.get('/:id',getBom);
router.post('/create', postBom);
router.post('/createmultiple', postMultipleBom);
router.post('/updatemultiple', updateMultiplebomController);
router.post('/updatemultiplecheckstatus', updateCheckStatusController);
router.put('/update/:id', updateBom);
router.delete('/delete/:id', deleteBom);
//v2
router.get('/v2/getdropdown', getDropdownBom);
router.post('/v2/getvaluebypartno', getValuebypartno);

module.exports = router;



// module.exports ={
//     getValuebypartno,
//     getDropdownBom
// }