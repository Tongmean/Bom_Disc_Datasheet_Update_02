const dbconnect = require('../../middleware/Dbconnect');

const D_selledService = require('../../services/D_sellected')
const D_partnomoldmachine = require('../../services/D_partno_mold_machine')

const getAllpartno_mold_machine = async (req, res) =>{
    try {
        const result = await D_partnomoldmachine.getPartnomoldMachine();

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
const getSelletedpartno_mold_machineandmachinse = async (req, res) =>{
    try {
        const resultMachinecode = await D_selledService.getMachineCode();
        const resultPartno_mold = await D_selledService.getPartnomold();

        res.status(200).json({
            success: true,
            msg:'สร้างคำขอใหม่สำเร็จ',
            data: {
                dataMachinecode : resultMachinecode,
                dataPartno_mold : resultPartno_mold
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


const createPartnomoldMachine= async (req, res) => {
    const payload = req.body
    const userEmail = req.user.email
    console.log('payload', payload)
    try {
         await dbconnect.query('BEGIN');

        // 01 Check Duplicate & Save into DB (per item in array)
        const postPartnomoldMachine = [];
        const skipPostpartnoMoldmachine = [];
        for(const item of payload.partno_mold_machine){
            //02 CHECK DUPLICATE
            console.log('item', item)

            const partno_mold_machine = await D_partnomoldmachine.checkDuplicatePartnomoldMachine(item)
            //03 if record > 0 then it mean dupliacte (if duplicate then skip)
            console.log('partno_mold_machine',partno_mold_machine)
            if (partno_mold_machine.length > 0){
                skipPostpartnoMoldmachine.push(`//${item.partno_mold}-${item.machine}`)
            }else{
                const partno_mold_machine = {
                    partno_mold: item.partno_mold,
                    machine:item.machine ,
                    pressure_per_mold : item.pressure_per_mold
                   
                    
                }
                const result = await D_partnomoldmachine.createPartnomoldMachine(partno_mold_machine, userEmail)
                postPartnomoldMachine.push(result[0])
            }

        }
        await dbconnect.query('COMMIT');

        // 03 Response with saved & skipped summary for both DBs
        return res.status(200).json({
            success: true,
            msg: `Process completed, Duplicate: ${skipPostpartnoMoldmachine.length}: ${skipPostpartnoMoldmachine} & Save: ${postPartnomoldMachine.length} : ${postPartnomoldMachine}(Record)!!! `,
            data:{
                partnomoldmachine: {
                    saved: postPartnomoldMachine,
                    skipped: skipPostpartnoMoldmachine.length > 0 ? skipPostpartnoMoldmachine : 'No duplicates found'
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



module.exports={
    getAllpartno_mold_machine,
    getSelletedpartno_mold_machineandmachinse,
    createPartnomoldMachine
}

// getMachineCode,
//     getPartnomold
// // getAreaandThickness,
//     getSG,
//     getPartnoformDrawing,
//     getPressmoldCode,
//     getHotpressmoldCode,
//     getHotpressmachineCode,
//     getPressmachineCode,

//     getAreadrawing,
//     getThicknessdrawing