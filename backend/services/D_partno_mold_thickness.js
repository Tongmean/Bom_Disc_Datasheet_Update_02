const dbconnect = require('../middleware/Dbconnect');
///Grade + MOLD+Weight+thickness
const getPartnomoldWeightthickness = async (payload) =>{
    const mysql =`
        SELECT DISTINCT
            dpm.partno, 
            dpm.press_mold, 
            dpm.hotpress_mold, 
            dpm.area, 
            dpm.thickness, 
            press."Hole_Active_Quantity" AS "press_active_cavity", 
            hotpress."Hole_Active_Quantity" AS "hotpress_active_cavity"
        FROM public.datasheet_partno_mold_thickness dpm
        LEFT JOIN "Mold" AS press
            ON press."Mold_Code" = dpm.press_mold
        LEFT JOIN "Mold" AS hotpress
            ON hotpress."Mold_Code" = dpm.hotpress_mold
        WHERE dpm.partno = $1
        AND dpm.press_mold = $2
        AND dpm.hotpress_mold = $3
        AND dpm.thickness = $4

    `
    const values = [payload.partno,payload.press_mold, payload.hotpress_mold, payload.thickness]
    const result = await dbconnect.query(mysql, values);
    return result.rows
}

const checkDuplicatepartnoMoldthickness  = async (payload, userEmail) =>{
        const mysql =`
        SELECT * FROM public.datasheet_partno_mold_thickness
        WHERE partno = $1
        AND    press_mold = $2
        AND    hotpress_mold= $3
		AND thickness = $4
    `;
    const values = [payload.partno,payload.press_mold, payload.hotpress_mold, payload.thickness, ]
    const result = await dbconnect.query(mysql, values);
    return result.rows
}
const createPartnomoldThickness  = async (payload, userEmail) =>{
        const mysql =`
        INSERT INTO public.datasheet_partno_mold_thickness (
        partno_mold_thickness,
        partno,
        press_mold,
        hotpress_mold,
        area,
        thickness,
        thickness_lining,
        created_by
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8);

    `
    const partno_mold_thickness = `D${payload.partno}-${payload.press_mold}-${payload.hotpress_mold}-(${payload.thickness})`;

    const values = [ partno_mold_thickness ,payload.partno, payload.press_mold, payload.hotpress_mold, payload.area, payload.thickness, payload.thickness_lining, userEmail]
    const result = await dbconnect.query(mysql, values);
    return result.rows
}
module.exports = {
    getPartnomoldWeightthickness,
    createPartnomoldThickness,
    checkDuplicatepartnoMoldthickness
}