const express = require('express');
const router = express.Router();
const {updatestdboxController,getAllcodebyidController, poststdboxController, getAlllayoutCode } =  require("../controller/Stdboxcontroller");


router.post('/create', poststdboxController);
router.get('/layoutcode', getAlllayoutCode);
router.post('/boxcodebypartno', getAllcodebyidController);
router.post('/update', updatestdboxController);



module.exports = router;