const express = require('express');
const router = express.Router();
const { 
    getMpoints,
    getMpoint,
    postMpoint,
    updateMpoint
} =  require("../controller/M_Point");


router.get('/', getMpoints);
router.get('/:id', getMpoint);
router.post('/create', postMpoint);
router.put('/update/:id',updateMpoint);



module.exports = router;