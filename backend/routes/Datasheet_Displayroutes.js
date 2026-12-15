const express = require('express');
const Dcontroller = require('../controller/datasheetController/D_display')
const DpartnoMoldthickness = require('../controller/datasheetController/D_partno_mold_thickness')
const DpartnoMoldthicknessformulation  = require('../controller/datasheetController/D_partno_mold_thickness_formulation')
const DpartnoMoldmachince  = require('../controller/datasheetController/D_partno_mold_machine')
const DpartnoGradeethickness = require('../controller/datasheetController/D_partno_grade_order')
const router = express.Router();


//  DatasheetDisplaypressure,
//     DatasheetDisplayweight

router.post('/Dreportweight/', Dcontroller.DatasheetDisplayweight);
router.post('/Dreportpressure', Dcontroller.DatasheetDisplaypressure);
router.post('/Dreport', Dcontroller.DatasheetDisplay);

//partno+mold+thickness
router.post('/createpartnomoldthickness', DpartnoMoldthickness.createPartnomoldThickness);
router.post('/getallpartnomoldthickness', DpartnoMoldthickness.getAllpartnoMoldthickness);
router.post('/getslellectedpartnomoldthicknessArea', DpartnoMoldthickness.getSellectedpartno_mold_thickness_area);


//partno+mold+thickness+formulation
router.post('/getallpartnomoldthicknessformulation', DpartnoMoldthicknessformulation.getAllpartno_mold_thickness_formulation);
router.post('/getsellectedpartnomoldthicknessformulation', DpartnoMoldthicknessformulation.getSellectedpartno_mold_thickness_formulation);
router.post('/createpartnomoldthicknessformulation', DpartnoMoldthicknessformulation.createPartnomoldthicknessFormulation);
router.post('/getrecordbypartnomoldthicknessformulation', DpartnoMoldthicknessformulation.getRecordbyPartnomoldThicknessformulation);
router.post('/updatemultiplepartnomoldthicknessformulation', DpartnoMoldthicknessformulation.updateMultiplePartnomoldthicknessFormulationcontroller);

router.post('/updatepartnomoldthicknessformulation', DpartnoMoldthicknessformulation.updatePartnomoldthicknessFormulation);

//partno mold machinse
router.post('/getsellectedpartnomoldmachine', DpartnoMoldmachince.getSelletedpartno_mold_machineandmachinse);
router.post('/getallpartnomoldmachine', DpartnoMoldmachince.getAllpartno_mold_machine);
router.post('/createpartnomoldmachine', DpartnoMoldmachince.createPartnomoldMachine);
// partno getPartnogradeThickness
router.post('/getallpartnogradethickness', DpartnoGradeethickness.getAllpartno_grade_thickness);
router.post('/getsellectedpartnogradethickness', DpartnoGradeethickness.getSellectedpartno_grade_thickness);
router.post('/createpartnogradethickness', DpartnoGradeethickness.createPartnoGradethickness);
router.post('/updatepartnogradethickness', DpartnoGradeethickness.updatePartnoGradethickness);
router.post('/getpartnogradethicknessbypartnogradethickness', DpartnoGradeethickness.getPartnoformulartionThciknessbyPartnoformulartionThciknesscontroler);
router.post('/getallpartnogradethickness2', DpartnoGradeethickness.getAllPartnomoldThicknessformulation2);


module.exports = router;