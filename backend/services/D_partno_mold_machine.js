const dbconnect = require('../middleware/Dbconnect');
///Grade + MOLD+Weight+thickness
const getPartnomoldmachinePress = async (payload) =>{
    const mysql =`
        SELECT DISTINCT
            dpm.partno, 
            dpm.press_mold, 
            press."Hole_Active_Quantity",
            dpm_machine.machine, 
            dpm_machine.pressure_per_mold, 
            press_machine."Type_Machine" AS press_type,
            press_machine."Diameter" AS press_diameter


        FROM public.datasheet_partno_mold_machine dpm_machine

        LEFT JOIN datasheet_partno_mold dpm
            ON dpm_machine.partno_mold = dpm.partno_mold_thickness

        LEFT JOIN "Mold" AS press
            ON press."Mold_Code" = dpm.press_mold

        -- Press machine
        LEFT JOIN "Machine" AS press_machine
            ON press_machine."Diameter" = SPLIT_PART(dpm_machine.machine, '-', 2)

        -- 🔥 ADD THIS: Hotpress machine
        LEFT JOIN "Machine" AS hotpress_machine
            ON hotpress_machine."Diameter" = SPLIT_PART(dpm_machine.machine, '-', 2)

        WHERE dpm.partno = $1
        AND dpm.press_mold = $2
        AND dpm.hotpress_mold = $3
        AND hotpress_machine."Type_Machine" = 'เครื่องอัดขึ้นรูปพิมพ์เย็น'

    `
    const values = [payload.partno,payload.press_mold, payload.hotpress_mold]
    const result = await dbconnect.query(mysql, values);
    return result.rows
}
const getPartnomoldmachineHotpress = async (payload) =>{
    const mysql =`
        SELECT DISTINCT
            dpm.partno, 
            dpm.press_mold, 
            dpm.hotpress_mold,
            hotpress."Hole_Active_Quantity",
            dpm_machine.machine AS machine_group, 
            dpm_machine.pressure_per_mold, 
            press_machine."Type_Machine" AS press_type,
            press_machine."Diameter" AS hotpress_diameter,
            press_machine."Machine_Code" AS Machine_Code


        FROM public.datasheet_partno_mold_machine dpm_machine

        LEFT JOIN datasheet_partno_mold dpm
            ON dpm_machine.partno_mold = dpm.partno_mold_thickness

        LEFT JOIN "Mold" AS hotpress
            ON hotpress."Mold_Code" = dpm.hotpress_mold

        -- Press machine
        LEFT JOIN "Machine" AS press_machine
            ON press_machine."Diameter" = SPLIT_PART(dpm_machine.machine, '-', 2)

        -- 🔥 ADD THIS: Hotpress machine
        LEFT JOIN "Machine" AS hotpress_machine
            ON hotpress_machine."Diameter" = SPLIT_PART(dpm_machine.machine, '-', 2)

        WHERE dpm.partno = $1
        AND dpm.press_mold = $2
        AND dpm.hotpress_mold = $3
        AND hotpress_machine."Type_Machine" = 'เครื่องอัดขึ้นรูปพิมพ์ร้อน';
    `
    const values = [payload.partno,payload.press_mold, payload.hotpress_mold]
    const result = await dbconnect.query(mysql, values);
    return result.rows
}
const getPartnomoldMachine = async () =>{
    const mysql = `
        SELECT partno, press_mold,hotpress_mold,machine, area , pressure_per_Mold
        FROM datasheet_partno_mold_machine m
        LEFT JOIN datasheet_partno_mold d
            ON m.partno_mold = d.partno_mold_thickness
        ORDER BY m.partno_mold ASC;
    `
    const result = await dbconnect.query(mysql)
    return result.rows
}

const checkDuplicatePartnomoldMachine = async (payload) =>{
        const query = `
            SELECT * FROM public.datasheet_partno_mold_machine
            WHERE partno_mold = $1
            AND machine = $2
    `;
    // const partno_mold_thickness_fomulation = `${payload.partno_mold_thickness}-${payload.formulation}`;
    const values = [
      payload.partno_mold,
      payload.machine,
    ];
    const result = await dbconnect.query(query, values);
    //     console.log("values",values)
    // console.log("result",result.rows)

    return result.rows
}
const createPartnomoldMachine = async (payload, userEmail) =>{
        const query = `
            INSERT INTO public.datasheet_partno_mold_machine(partno_mold_machine, partno_mold, machine, pressure_per_mold, created_by)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *;
    `;
    const partno_mold_machine = `${payload.partno_mold}-${payload.machine}`;
    const values = [
      partno_mold_machine,
      payload.partno_mold,
      payload.machine,
      payload.pressure_per_mold,
      userEmail
    ];
    const result = await dbconnect.query(query, values);
    return result.rows
}

module.exports = {
    getPartnomoldmachinePress,
    getPartnomoldmachineHotpress,
    getPartnomoldMachine,

    checkDuplicatePartnomoldMachine,
    createPartnomoldMachine
}