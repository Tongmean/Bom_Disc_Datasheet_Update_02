const express = require('express');
const router = express.Router();
const {    
    Qcgetmethod,
    Qcpostmethod,
    M_Point_inspection } =  require("../controller/Toeycontroller");

router.get('/get', Qcgetmethod);
router.post('/post', Qcpostmethod);
router.post('/mpoint', M_Point_inspection);



module.exports = router;