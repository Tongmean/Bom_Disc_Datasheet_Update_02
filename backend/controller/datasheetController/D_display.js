const getPartnomoldWeightthicknessService = require('../../services/D_partno_mold_thickness')
const getPartnomoldWeightthicknessFormulationService = require('../../services/D_partno_mold_thickness_formulation')
const getPartnomoldMachineService = require('../../services/D_partno_mold_machine')


const DatasheetDisplay = async (req, res) =>{
    const payload = req.body
    // console.log("payload", payload)
    try {
        const resultGetpartnoMoldWeightThickness = await getPartnomoldWeightthicknessService.getPartnomoldWeightthickness(payload);
        const resultGetpartnoMoldWeightThicknessformulation = await getPartnomoldWeightthicknessFormulationService.getPartnomoldWeightthicknessFormulation(payload);
        const resultGetpartnoMoldWeightThicknessformulationTemp = await getPartnomoldWeightthicknessFormulationService.getPartnomoldWeightthicknessFormulationtemp(payload);
        const resultPartnomachinePress = await getPartnomoldMachineService.getPartnomoldmachinePress(payload);
        const resultPartnomachineHotpress = await getPartnomoldMachineService.getPartnomoldmachineHotpress(payload);


        res.status(200).json({
            success: true,
            msg:'สร้างคำขอใหม่สำเร็จ',
            data:{
                
                // dataPartnomoldWeightthickness: resultGetpartnoMoldWeightThickness,
                // dataPartnomoldWeightthicknessFormulation: resultGetpartnoMoldWeightThicknessformulation,
                // dataPartnomachinePress: resultPartnomachinePress,
                // dataPartnomachineHotpress: resultPartnomachineHotpress,
                // dataPartnomoldWeightthicknessFormulationtemp: resultGetpartnoMoldWeightThicknessformulationTemp
                info: resultGetpartnoMoldWeightThickness,
                formulations: resultGetpartnoMoldWeightThicknessformulation,
                machinePress: resultPartnomachinePress,
                machineHot: resultPartnomachineHotpress,
                temps: resultGetpartnoMoldWeightThicknessformulationTemp
            }
        })
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            msg: 'มีปัญหาเกิดขึ้นระหว่างการสร้างคำขอ',
            error: error.message
        });
    }
}

const DatasheetDisplaypressure = async (req, res) =>{
    try {
        const result = await getPartnomoldMachineService.getPartnomoldMachine();
        res.status(200).json({
            success: true,
            msg:'สร้างคำขอใหม่สำเร็จ',
            data: result
        })
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            msg: 'มีปัญหาเกิดขึ้นระหว่างการสร้างคำขอ',
            error: error.message
        });
    }
}
const DatasheetDisplayweight = async (req, res) =>{
    try {
        const result = await getPartnomoldWeightthicknessFormulationService.getPartnomoldThicknessformulation();
        res.status(200).json({
            success: true,
            msg:'สร้างคำขอใหม่สำเร็จ',
            data: result
        })
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            msg: 'มีปัญหาเกิดขึ้นระหว่างการสร้างคำขอ',
            error: error.message
        });
    }
}


module.exports ={
    DatasheetDisplay,
    DatasheetDisplaypressure,
    DatasheetDisplayweight
}