const dbconnect = require('../../middleware/Dbconnect');

const D_selledService = require('../../services/D_sellected')
const  D_partno_mold_thickness_formulationService = require('../../services/D_partno_mold_thickness_formulation')

const getAllpartno_mold_thickness_formulation = async (req, res) =>{
    try {
        const result = await D_partno_mold_thickness_formulationService.getAllPartnomoldThicknessformulation();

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

const getSellectedpartno_mold_thickness_formulation = async (req, res) =>{
    try {
        const resultPartno_mold_thickness = await D_selledService.getpartno_mold_thickness();
        const resultFormulation = await D_selledService.getSG();
        // console.log('resultFormulation', resultFormulation)
        res.status(200).json({
            success: true,
            msg:'สร้างคำขอใหม่สำเร็จ',
            data: {
                partno_mold_thickness : resultPartno_mold_thickness,
                formulation : resultFormulation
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


const createPartnomoldthicknessFormulation = async (req, res) => {
    const payload = req.body
    const userEmail = req.user.email

    try {
         await dbconnect.query('BEGIN');

        // 01 Check Duplicate & Save into DB (per item in array)
        const postPartnomoldThicknessformulation = [];
        const skipPostpartnoMoldthicknessFormulation = [];
        for(const item of payload.partno_mold_thickness_formulation){
            //02 CHECK DUPLICATE
            const partno_mold_thickness_formulation = await D_partno_mold_thickness_formulationService.checkDuplicatePartnomoldWeightthicknessFormulation(item)
            //03 if record > 0 then it mean dupliacte (if duplicate then skip)
            if (partno_mold_thickness_formulation.length > 0){
                skipPostpartnoMoldthicknessFormulation.push(`//${item.partno_mold_thickness}-${item.partno_mold_thickness}`)
            }else{
                const partno_mold_thickness_formulation_item = {
                    partno_mold_thickness: item.partno_mold_thickness,
                    formulation:item.formulation ,
                    grade_f : item.grade_f,
                    weight_f : item.weight_f,
                    grade_u : item.grade_u,
                    weight_u: item.weight_u 
                    
                }
                const result = await D_partno_mold_thickness_formulationService.createPartnomoldWeightthicknessFormulation(partno_mold_thickness_formulation_item, userEmail)
                postPartnomoldThicknessformulation.push(result[0])
            }

        }
        await dbconnect.query('COMMIT');

        // 03 Response with saved & skipped summary for both DBs
        return res.status(200).json({
            success: true,
            msg: `Process completed, Duplicate: ${skipPostpartnoMoldthicknessFormulation.length}: ${skipPostpartnoMoldthicknessFormulation} & Save: ${postPartnomoldThicknessformulation.length} : ${postPartnomoldThicknessformulation}(Record)!!! `,
            data:{
                partno_mold_thickness_formulation: {
                    saved: postPartnomoldThicknessformulation,
                    skipped: skipPostpartnoMoldthicknessFormulation.length > 0 ? skipPostpartnoMoldthicknessFormulation : 'No duplicates found'
                }
             
            }
            
        });

    } catch (error) {
        console.error(error);
        await dbconnect.query('ROLLBACK');
        res.status(500).json({
            success: false,
            msg: 'An error occurred while processing the check form',
            error: error.message
        });

    }
}

const getRecordbyPartnomoldThicknessformulation = async (req, res) => {
    const payload = req.body
    const mysql = `
        SELECT * FROM public.datasheet_partno_mold_thickness_fomulation
        WHERE "partno_mold_thickness_fomulation" = $1
    `
    
    try {
        dbconnect.query(mysql,[payload.partno_mold_thickness_formulation], (err, result) => {
            if (err) {
                res.status(500).json({
                    success: false,
                    msg: "ดึงข้อมูลไม่สำเร็จ",
                    data: err // 'result' would be undefined in case of error
                });
            } else {
                res.status(200).json({
                    success: true,
                    msg: "ดึงข้อมูลทั้งหมดได้สำเร็จ",
                    data: result.rows // PostgreSQL returns data in 'rows'
                });
            }
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            msg: "มีปัญาเกิดขึ้นระว่างการดึงข้อมูล",
            data: error
        });
    }
};


const updatePartnomoldthicknessFormulation = async (req, res) => {
    const payload = req.body;
    // const partno_mold_thickness_formulation = payload
    const old_value = payload.partno_mold_thickness_formulation[0].old_value
    const new_value = payload.partno_mold_thickness_formulation[0].new_value
    // const { old_value, new_value } = req.body;
    // console.log("partno_mold_thickness_formulation", payload.partno_mold_thickness_formulation)
    // console.log(" payload[0]", payload.partno_mold_thickness_formulation[0])
    const userEmail = req.user.email
    try {
        await dbconnect.query('BEGIN');
        // 1️⃣ Generate OLD PK
        const old_id = `${old_value.partno_mold_thickness}-${old_value.formulation}`;

        // 2️⃣ Generate NEW PK
        const new_id = `${new_value.partno_mold_thickness}-${new_value.formulation}`;
        // const result = await D_partno_mold_thickness_formulationService.updatePartnomoldWeightthicknessFormulationservice(payload)
        // 3️⃣ Check duplicate (if PK changed)
        if (old_id !== new_id){
            const resultCheck = await D_partno_mold_thickness_formulationService.checkDuplicatePartnomoldWeightthicknessFormulation(new_value)
            if(resultCheck.rowCount > 0) {
                // await dbconnect.query()
                await dbconnect.query('ROLLBACK');
                return res.status(400).json({
                    msg: 'Duplicate new key',
                    success : false,
                    data: resultCheck
                });
            }
        }
        // 4️⃣ Update
        const updateResult = await D_partno_mold_thickness_formulationService.updatePartnomoldWeightthicknessFormulationservice(old_value, new_value, userEmail)
        if (updateResult.rowCount === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({
                msg: 'Record not found or already changed',
                success: false,
                data: updateResult
            });
        }
        await dbconnect.query('COMMIT');

        // 03 Response with saved & skipped summary for both DBs
        return res.status(200).json({
            success: true,
            msg: `${updateResult[0].partno_mold_thickness_fomulation} อัทเดทสำเร็จ ครับ`,
            data: updateResult
             
            
        });

    } catch (error) {
        console.error(error);
        await dbconnect.query('ROLLBACK');
        res.status(500).json({
            success: false,
            msg: 'An error occurred while processing the check form',
            error: error.message
        });

    }
}


module.exports={
    getAllpartno_mold_thickness_formulation,
    getSellectedpartno_mold_thickness_formulation,
    createPartnomoldthicknessFormulation,
    updatePartnomoldthicknessFormulation,
    getRecordbyPartnomoldThicknessformulation
}


// getAreaandThickness,
//     getSG,
//     getPartnoformDrawing,
//     getPressmoldCode,
//     getHotpressmoldCode,
//     getHotpressmachineCode,
//     getPressmachineCode,

//     getAreadrawing,
//     getThicknessdrawing