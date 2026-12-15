// getPartnogradeThickness
const dbconnect = require('../../middleware/Dbconnect');

const D_selledService = require('../../services/D_sellected')
const D_getPartnogradethickness = require('../../services/D_partno_grade_thickness')
const getAllpartno_grade_thickness = async (req, res) =>{
    try {
        const result = await D_getPartnogradethickness.getPartnogradeThickness();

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
const getSellectedpartno_grade_thickness = async (req, res) =>{
    try {
        const result = await D_getPartnogradethickness.getSellectedpartnoGradethickness();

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
const getPartnoformulartionThciknessbyPartnoformulartionThciknesscontroler = async (req, res) =>{
    const payload = req.body
    try {
        const result = await D_selledService.getPartnoformulartionThciknessbyPartnoformulartionThciknessb(payload);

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



const createPartnoGradethickness= async (req, res) => {
    const payload = req.body
    const userEmail = req.user.email
    console.log('payload', payload)
    try {
         await dbconnect.query('BEGIN');

        // 01 Check Duplicate & Save into DB (per item in array)
        const postPartnoGradethickness = [];
        const skipPostpartnoGraethickness = [];
        for(const item of payload.partnogradethickness){
            //02 CHECK DUPLICATE
            // console.log('item', item)

            const resultD_getPartnogradethickness = await D_getPartnogradethickness.checkDupliactePartnoGradethickness(item)
            //03 if record > 0 then it mean dupliacte (if duplicate then skip)
            // console.log('result',resultD_getPartnogradethickness)
            if (resultD_getPartnogradethickness.length > 0){
                skipPostpartnoGraethickness.push(`//${item.partno_mold_thickness_grade}-${item.piece_order}`)
            }else{
                const partnoGradethicknessitem = {
                    piece_order: item.piece_order,
                    partno_mold_thickness_grade:item.partno_mold_thickness_grade ,
                    quantity : item.quantity
                   
                    
                }
                const result = await D_getPartnogradethickness.createPartnoGradethickness(partnoGradethicknessitem, userEmail)
                console.log("result",result)
                postPartnoGradethickness.push(result[0])
            }

        }
        await dbconnect.query('COMMIT');

        // 03 Response with saved & skipped summary for both DBs
        return res.status(200).json({
            success: true,
            msg: `Process completed, Duplicate: ${skipPostpartnoGraethickness.length}: ${skipPostpartnoGraethickness} & Save: ${postPartnoGradethickness.length} : ${postPartnoGradethickness}(Record)!!! `,
            data:{
                partnoGradethickness: {
                    saved: postPartnoGradethickness,
                    skipped: skipPostpartnoGraethickness.length > 0 ? skipPostpartnoGraethickness : 'No duplicates found'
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

// const updatePartnoGradethickness= async (req, res) => {
//     const payload = req.body
//     const userEmail = req.user.email
//     // console.log('payload', payload)
//     try {
//          await dbconnect.query('BEGIN');

//         // 01 Check Duplicate & Save into DB (per item in array)
//         const updatePartnoGradethickness = [];
//         const skipPostpartnoGraethickness = [];
//         for(const item of payload.partno_formulation_thickness){
//             const old_value = item.old_value
//             const new_value = item.new_value

//              // 🔹 Split string
//             const parts_old_value = old_value.partno_mold_thickness_grade.split('-');

//             const partno_old_value = parts_old_value[0];                  // D9988
//             const thickness_old_value = parts_old_value[parts_old_value.length - 2]; // (29)
//             const formulation_old_value = parts_old_value[parts_old_value.length - 1]; // 295

//             // 🔹 Build new format
//             const partno_grade_thickness_picece_old_value = `${partno_old_value}-${formulation_old_value}-${thickness_old_value}-${old_value.piece_order}`;
//             //New
//             // 🔹 Split string
//             const parts_new_value = new_value.partno_mold_thickness_grade.split('-');

//             const partno_new_value = parts_new_value[0];                  // D9988
//             const thickness_new_value = parts_new_value[parts_new_value.length - 2]; // (29)
//             const formulation_new_value = parts_new_value[parts_new_value.length - 1]; // 295

//             // 🔹 Build new format
//             const partno_grade_thickness_picece_new_value = `${partno_new_value}-${formulation_new_value}-${thickness_new_value}-${new_value.piece_order}`;
            

//             // 3️⃣ Check duplicate (if PK changed)
//             if (partno_grade_thickness_picece_old_value !== partno_grade_thickness_picece_new_value){
//                 const resultCheck = await D_getPartnogradethickness.checkDupliactePartnoGradethickness(new_value)
//                 if (resultCheck.length > 0){
//                 skipPostpartnoGraethickness.push(`//${item.partno_mold_thickness_grade}-${item.piece_order}`)
//             }
//             }else{
//                 const partnoGradethicknessitem = {
//                     piece_order: item.piece_order,
//                     partno_mold_thickness_grade:item.partno_mold_thickness_grade ,
//                     quantity : item.quantity
                   
                    
//                 }
//                 const result = await D_getPartnogradethickness.updatePartnoGradethicknessService(old_value, new_value, userEmail)
//                 postPartnoGradethickness.push(result[0])
//             }

//         }
//         await dbconnect.query('COMMIT');

//         // 03 Response with saved & skipped summary for both DBs
//         return res.status(200).json({
//             success: true,
//             msg: `Process completed, Duplicate: ${skipPostpartnoGraethickness.length}: ${skipPostpartnoGraethickness} & Save: ${postPartnoGradethickness.length} : ${postPartnoGradethickness}(Record)!!! `,
//             data:{
//                 partnoGradethickness: {
//                     saved: postPartnoGradethickness,
//                     skipped: skipPostpartnoGraethickness.length > 0 ? skipPostpartnoGraethickness : 'No duplicates found'
//                 }
             
//             }
            
//         });

//     } catch (error) {
//         console.error(error);
//         await dbconnect.query('ROLLBACK');
//         res.status(500).json({
//             success: false,
//             msg: 'An error occurred while processing the check form',
//             error: error.message
//         });

//     }
// }

const updatePartnoGradethickness = async (req, res) => {
    const payload = req.body;
    const userEmail = req.user.email;
    // console.log("payload",payload)

    try {
        await dbconnect.query('BEGIN');

        const postPartnoGradethickness = [];      // ✅ Fixed name
        const skipPostpartnoGraethickness = [];

        // ✅ Fix 1: flatten nested array structure
        for (const innerArr of payload.partno_formulation_thickness) {
            for (const item of innerArr) {
                const { old_value, new_value } = item;

                const buildKey = (val) => {
                    const parts = val.partno_mold_thickness_grade.split('-');
                    const partno     = parts[0];
                    const thickness  = parts[parts.length - 2];
                    const formulation = parts[parts.length - 1];
                    return `${partno}-${formulation}-${thickness}-${val.piece_order}`;
                };

                const oldKey = buildKey(old_value);
                const newKey = buildKey(new_value);

                if (oldKey !== newKey) {
                    // PK changed — check for duplicate
                    const resultCheck = await D_getPartnogradethickness.checkDupliactePartnoGradethickness(new_value);
                    if (resultCheck.length > 0) {
                        skipPostpartnoGraethickness.push(`//${new_value.partno_mold_thickness_grade}-${new_value.piece_order}`);
                    } else {
                        // ✅ Fix 3: non-duplicate changed PK → still update
                        const result = await D_getPartnogradethickness.updatePartnoGradethicknessService(old_value, new_value, userEmail);
                        postPartnoGradethickness.push(result[0]);
                    }
                } else {
                    // PK unchanged — update directly
                    const result = await D_getPartnogradethickness.updatePartnoGradethicknessService(old_value, new_value, userEmail);
                    postPartnoGradethickness.push(result[0]);
                }
            }
        }

        await dbconnect.query('COMMIT');

        return res.status(200).json({
            success: true,
            msg: `Process completed, Duplicate: ${skipPostpartnoGraethickness.length}: ${skipPostpartnoGraethickness} & Save: ${postPartnoGradethickness.length} (Record)!!!`,
            data: {
                partnoGradethickness: {
                    saved: postPartnoGradethickness,
                    skipped: skipPostpartnoGraethickness.length > 0
                        ? skipPostpartnoGraethickness
                        : 'No duplicates found'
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
};



const getAllPartnomoldThicknessformulation2 = async (req, res) => {
    const payload = req.body
    const mysql = `
        SELECT DISTINCT partno_mold_thickness_fomulation FROM public.datasheet_partno_mold_thickness_fomulation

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
module.exports={
   getAllpartno_grade_thickness,
   getSellectedpartno_grade_thickness,
   createPartnoGradethickness,
   updatePartnoGradethickness,
   getPartnoformulartionThciknessbyPartnoformulartionThciknesscontroler,
   getAllPartnomoldThicknessformulation2

}

