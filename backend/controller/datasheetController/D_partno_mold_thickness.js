const dbconnect = require('../../middleware/Dbconnect');

const D_selledService = require('../../services/D_sellected')
const D_partno_moldService  = require('../../services/D_partno_mold')
const D_partno_mold_thickness =require('../../services/D_partno_mold_thickness')

const createPartnomoldThickness = async (req, res) =>{
    const userEmail = req.user.email
    const payload = req.body;
    // console.log("payload",payload)
    try {
        await dbconnect.query('BEGIN');

        // 01 Check Duplicate & Save into 2 DBs (per item in array)
        const postPartnomoldThickness = [];
        const skippedPartnomoldThickness = [];

        const postPartnoMold = [];
        const skippedPartnoMold = [];

        for (const item of payload.partno_mold_thickness) {

            // --- DB 1: partno_mold_thickness ---
            const partnoMoldthicknessExist = await D_partno_mold_thickness.checkDuplicatepartnoMoldthickness(item);
            // console.log("partnoMoldthicknessExist",partnoMoldthicknessExist)
            if (partnoMoldthicknessExist.length > 0) {
                skippedPartnomoldThickness.push(`${item.partno}-${item.press_mold}-${item.hotpress_mold}-(${item.thickness})`);
            } else {
                const partnoMoldThicknessItem = {
                    partno: item.partno,
                    press_mold: item.press_mold,
                    hotpress_mold: item.hotpress_mold,
                    thickness: item.thickness,
                    thickness_lining : item.thicknesslining,
                    area: item.area
                };
                // console.log("partnoMoldThicknessItem",partnoMoldThicknessItem)
                const result1 = await D_partno_mold_thickness.createPartnomoldThickness(partnoMoldThicknessItem); // fix: use correct method
                postPartnomoldThickness.push(result1[0]);
            }

            // --- DB 2: partno_mold ---
            const partnoMoldExist = await D_partno_moldService.checkDuclicatepartnoMold(item);
            // console.log("partnoMoldExist", partnoMoldExist)
            if (partnoMoldExist.length > 0) {
                skippedPartnoMold.push(`${item.partno}-${item.press_mold}-${item.hotpress_mold}`);
            } else {
                const partnoMoldItem = {
                    partno: item.partno,
                    press_mold: item.press_mold,
                    hotpress_mold: item.hotpress_mold,
                    area: item.area
                };
                const result2 = await D_partno_moldService.createPartnomold(partnoMoldItem); // fix: use correct method
                postPartnoMold.push(result2[0]);
            }
        }

        await dbconnect.query('COMMIT');

        // 03 Response with saved & skipped summary for both DBs
        return res.status(200).json({
            success: true,
            msg: `Process completed, Duplicate: ${skippedPartnomoldThickness.length}: ${skippedPartnomoldThickness} & Save: ${postPartnomoldThickness.length} : ${postPartnomoldThickness}(Record)!!! `,
            data:{
                partno_mold_thickness: {
                    saved: postPartnomoldThickness,
                    skipped: skippedPartnomoldThickness.length > 0 ? skippedPartnomoldThickness : 'No duplicates found'
                },
                partno_mold: {
                    saved: postPartnoMold,
                    skipped: skippedPartnoMold.length > 0 ? skippedPartnoMold : 'No duplicates found'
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



const getAllpartnoMoldthickness = async (req, res) => {
    const mysql = `
        SELECT * FROM public.datasheet_partno_mold_thickness
        ORDER BY created_at DESC 
    `
    try {
        dbconnect.query(mysql, (err, result) => {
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


const getSellectedpartno_mold_thickness_area = async (req, res) =>{
    try {
        const resultPartno = await D_selledService.getPartnoformDrawing();
        const resultPress_mold = await D_selledService.getPressmoldCode();
        const resultHotpress_mold = await D_selledService.getHotpressmoldCode();
        const resultArea = await D_selledService.getAreadrawing();
        const resultThickness = await D_selledService.getThicknessdrawing();
        const resultThicknesslining = await D_selledService.getThicknessliningdrawing();
        res.status(200).json({
            success: true,
            msg:'สร้างคำขอใหม่สำเร็จ',
            data: {
                dataPartno: resultPartno,
                dataPress_mold: resultPress_mold,
                dataHorpress_mold : resultHotpress_mold,
                dataArea: resultArea,
                dataThickness : resultThickness,
                dataThicknesslining : resultThicknesslining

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


// const updatePartno_mold_machine = async (req, res) =>{
//     const payload = req.body;
//     // const partno_mold_thickness_formulation = payload
//     const old_value = payload.partno_mold_machine[0].old_value
//     const new_value = payload.partno_mold_machine[0].new_value
//     // const { old_value, new_value } = req.body;
//     // console.log("partno_mold_thickness_formulation", payload.partno_mold_thickness_formulation)
//     // console.log(" payload[0]", payload.partno_mold_thickness_formulation[0])
//     const userEmail = req.user.email

// }


module.exports={
    createPartnomoldThickness,
    getAllpartnoMoldthickness,
    getSellectedpartno_mold_thickness_area
}


