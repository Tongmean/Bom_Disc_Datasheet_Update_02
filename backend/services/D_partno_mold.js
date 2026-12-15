const dbconnect = require('../middleware/Dbconnect');
const checkDuclicatepartnoMold  = async (payload) =>{
        const mysql =`
        SELECT * FROM public.datasheet_partno_mold
        WHERE partno = $1
        AND    press_mold = $2
        AND    hotpress_mold= $3

    `
    const values = [payload.partno,payload.press_mold, payload.hotpress_mold ]
    const result = await dbconnect.query(mysql, values);
    return result.rows
}
const createPartnomold  = async (payload, userEmail) =>{
        const mysql =`
        INSERT INTO public.datasheet_partno_mold (
            partno_mold_thickness,
            partno,
            press_mold,
            hotpress_mold,
            area,
            created_by
        )
        VALUES ($1, $2, $3, $4, $5, $6);

    `
    const partno_mold_thickness = `D${payload.partno}-${payload.press_mold}-${payload.hotpress_mold}`;

    const values = [ partno_mold_thickness ,payload.partno,payload.press_mold, payload.hotpress_mold, payload.area, userEmail]
    const result = await dbconnect.query(mysql, values);
    return result.rows
}
module.exports = {
    createPartnomold,
    checkDuclicatepartnoMold
}