const express = require('express');
const router = express.Router();
const {StdboxreportBypartno,Stdboxreport, BomreportByid,SD_Packagingdisplay, datasheetdisplaydweight, datasheetdisplaybypartno, Wiptostoredisplay, Homedisplay, Wipdisplay, Qcdisplay, Saledisplay, componentdisplay, datasheetdisplay } =  require("../controller/Displaycontroller");

router.get('/home', Homedisplay);
router.get('/stdbox', Stdboxreport);
router.get('/stdbox/:id', StdboxreportBypartno);
router.get('/home/:id', BomreportByid);
router.get('/wip', Wipdisplay);
router.get('/sdPakage', SD_Packagingdisplay);
router.get('/wiptostore', Wiptostoredisplay);
router.get('/Qc', Qcdisplay);
router.get('/saledisplay', Saledisplay);
router.get('/component', componentdisplay);
router.get('/datasheetdisplay', datasheetdisplay);
router.get('/datasheetdisplaydweight', datasheetdisplaydweight);
router.post('/datasheetdisplaybypartno', datasheetdisplaybypartno);



module.exports = router;