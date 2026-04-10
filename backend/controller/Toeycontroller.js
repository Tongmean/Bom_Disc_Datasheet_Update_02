const dbconnect = require('../middleware/Dbconnect');
const Qcgetmethod = async (req, res) => {
    const sqlCommand = 
    `
    SELECT 
        "bom"."Code_Fg", "bom"."Part_No", "bom"."Drawing_No", "bom"."Product_Spec_No", "bom"."Num", "bom"."Sale_Code_Bom",
        "drawingfile"."path" AS "drawingfile", "productspecfile"."path" AS "productspecfile",
        "bom"."Customer_Name","bom"."Weight","bom"."Emark_Id",
        "Product_Spec"."Slot", "Product_Spec"."Chamfer", "Product_Spec"."Color", "Product_Spec"."Coating", "Product_Spec"."Scoarching",
        "Product_Spec"."Scoarching","Product_Spec"."Scoarching_Coating_Id", "Product_Spec"."Color_Id", "Product_Spec"."Shim" 
    FROM 
        "bom"
    LEFT JOIN 
        "drawingfile" 
    ON 
        "bom"."Drawing_No" = "drawingfile"."drawing_no"
    LEFT JOIN 
        "productspecfile" 
    ON 
        "bom"."Product_Spec_No" = "productspecfile"."productspec_no"
    LEFT JOIN 
        "Product_Spec" 
    ON 
        "Product_Spec"."Product_Spec_Id" = "bom"."Product_Spec_No"

    `
    try {
        dbconnect.query(sqlCommand, (err, result) => {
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
        console.error(error);
        res.status(500).json({
            success: false,
            msg: "มีปัญาเกิดขึ้นระว่างการดึงข้อมูล",
            data: error
        });
    }
};
const Qcpostmethod = async (req, res) => {
    const {Code_Fg} = req.body;
    const sqlCommand = 
    `
    SELECT 
        "bom"."Code_Fg", "bom"."Part_No", "bom"."Drawing_No", "bom"."Product_Spec_No", "bom"."Num", "bom"."Sale_Code_Bom",
        "drawingfile"."path" AS "drawingfile", "productspecfile"."path" AS "productspecfile",
        "bom"."Customer_Name","bom"."Weight","bom"."Emark_Id",
        "Product_Spec"."Slot", "Product_Spec"."Chamfer", "Product_Spec"."Color", "Product_Spec"."Coating", "Product_Spec"."Scoarching",
        "Product_Spec"."Scoarching","Product_Spec"."Scoarching_Coating_Id", "Product_Spec"."Color_Id", "Product_Spec"."Shim" 
    FROM 
        "bom"
    LEFT JOIN 
        "drawingfile" 
    ON 
        "bom"."Drawing_No" = "drawingfile"."drawing_no"
    LEFT JOIN 
        "productspecfile" 
    ON 
        "bom"."Product_Spec_No" = "productspecfile"."productspec_no"
    LEFT JOIN 
        "Product_Spec" 
    ON 
        "Product_Spec"."Product_Spec_Id" = "bom"."Product_Spec_No"
    WHERE 
        "bom"."Code_Fg" = $1

    `
    try {
        dbconnect.query(sqlCommand,[Code_Fg], (err, result) => {
            if (err) {
                res.status(500).json({
                    success: false,
                    msg: "ดึงข้อมูลไม่สำเร็จ",
                    data: err // 'result' would be undefined in case of error
                });
            } else {
                if(result.rows.length > 0){
                    res.status(200).json({
                        success: true,
                        msg: "ดึงข้อมูลทั้งหมดได้สำเร็จ",
                        data: result.rows // PostgreSQL returns data in 'rows'
                    });
                }else{
                    res.status(200).json({
                        success: true,
                        msg: "ไม่พบข้อมูลที่ทานเรียก ครับ",
                        data: result.rows // PostgreSQL returns data in 'rows'
                    });
                }
                
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            msg: "มีปัญาเกิดขึ้นระว่างการดึงข้อมูล",
            data: error
        });
    }
};

const M_Point_inspection = async (req, res) => {
    const {Code_Fg, Type2} = req.body;
    const sqlCommanddrawing = 
    `
    SELECT Distinct
        "bom"."Code_Fg", "bom"."Part_No", "bom"."Product_Spec_No", "bom"."Num",
		"bom"."Drawing_No" AS "Compact_No",
        
        "M_Point_Inspection-Drawing"."Type2" AS "M_Type2_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m01" AS "M_Std_m01_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m01" AS "M_Plus_m01_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m01" AS "M_Minus_m01_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m01" AS "M_Sc_m01_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m02" AS "M_Std_m02_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m02" AS "M_Plus_m02_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m02" AS "M_Minus_m02_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m02" AS "M_Sc_m02_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m03" AS "M_Std_m03_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m03" AS "M_Plus_m03_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m03" AS "M_Minus_m03_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m03" AS "M_Sc_m03_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m04" AS "M_Std_m04_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m04" AS "M_Plus_m04_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m04" AS "M_Minus_m04_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m04" AS "M_Sc_m04_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m05" AS "M_Std_m05_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m05" AS "M_Plus_m05_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m05" AS "M_Minus_m05_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m05" AS "M_Sc_m05_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m06" AS "M_Std_m06_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m06" AS "M_Plus_m06_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m06" AS "M_Minus_m06_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m06" AS "M_Sc_m06_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m07" AS "M_Std_m07_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m07" AS "M_Plus_m07_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m07" AS "M_Minus_m07_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m07" AS "M_Sc_m07_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m08" AS "M_Std_m08_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m08" AS "M_Plus_m08_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m08" AS "M_Minus_m08_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m08" AS "M_Sc_m08_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m09" AS "M_Std_m09_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m09" AS "M_Plus_m09_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m09" AS "M_Minus_m09_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m09" AS "M_Sc_m09_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m10" AS "M_Std_m10_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m10" AS "M_Plus_m10_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m10" AS "M_Minus_m10_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m10" AS "M_Sc_m10_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m11" AS "M_Std_m11_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m11" AS "M_Plus_m11_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m11" AS "M_Minus_m11_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m11" AS "M_Sc_m11_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m12" AS "M_Std_m12_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m12" AS "M_Plus_m12_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m12" AS "M_Minus_m12_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m12" AS "M_Sc_m12_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m13" AS "M_Std_m13_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m13" AS "M_Plus_m13_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m13" AS "M_Minus_m13_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m13" AS "M_Sc_m13_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m14" AS "M_Std_m14_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m14" AS "M_Plus_m14_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m14" AS "M_Minus_m14_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m14" AS "M_Sc_m14_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m15" AS "M_Std_m15_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m15" AS "M_Plus_m15_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m15" AS "M_Minus_m15_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m15" AS "M_Sc_m15_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m16" AS "M_Std_m16_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m16" AS "M_Plus_m16_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m16" AS "M_Minus_m16_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m16" AS "M_Sc_m16_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m17" AS "M_Std_m17_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m17" AS "M_Plus_m17_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m17" AS "M_Minus_m17_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m17" AS "M_Sc_m17_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m18" AS "M_Std_m18_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m18" AS "M_Plus_m18_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m18" AS "M_Minus_m18_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m18" AS "M_Sc_m18_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m19" AS "M_Std_m19_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m19" AS "M_Plus_m19_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m19" AS "M_Minus_m19_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m19" AS "M_Sc_m19_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m20" AS "M_Std_m20_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m20" AS "M_Plus_m20_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m20" AS "M_Minus_m20_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m20" AS "M_Sc_m20_Drawing",
        
        "M_Point_Inspection-Drawing"."Std_m21" AS "M_Std_m21_Drawing",
        "M_Point_Inspection-Drawing"."Plus_m21" AS "M_Plus_m21_Drawing",
        "M_Point_Inspection-Drawing"."Minus_m21" AS "M_Minus_m21_Drawing",
        "M_Point_Inspection-Drawing"."Sc_m21" AS "M_Sc_m21_Drawing"

    FROM 
        "bom"
    LEFT JOIN 
        "Drawing" 
    ON 
        "bom"."Drawing_No" = "Drawing"."Compact_No_Modify_Drawing"
    LEFT JOIN 
        "Shim" 
    ON 
        "bom"."Shim_No" = "Shim"."Compact_No_Modify"
    LEFT JOIN 
        "Material" AS "Material-Drawing"
    ON 
        "bom"."Drawing_No" = "Material-Drawing"."Compact_No_Modify"
        
    LEFT JOIN 
        "M_Point_Inspection" AS "M_Point_Inspection-Drawing"
    ON 
        "Material-Drawing"."Drawing_no" = "M_Point_Inspection-Drawing"."Drawing_No"
        

    WHERE "bom"."Code_Fg" = $1 AND  "M_Point_Inspection-Drawing"."Type2" = $2

    `;
    const sqlCommandshim = 
    `
    SELECT Distinct
        "bom"."Code_Fg", "bom"."Part_No", "bom"."Product_Spec_No", "bom"."Num",
		"bom"."Drawing_No" AS "Compact_No",
		
        "M_Point_Inspection-Shim"."Type2" AS "M_Type2_Shim",

        "M_Point_Inspection-Shim"."Std_m01" AS "M_Std_m01_Shim",
        "M_Point_Inspection-Shim"."Plus_m01" AS "M_Plus_m01_Shim",
        "M_Point_Inspection-Shim"."Minus_m01" AS "M_Minus_m01_Shim",
        "M_Point_Inspection-Shim"."Sc_m01" AS "M_Sc_m01_Shim",
        
        "M_Point_Inspection-Shim"."Std_m02" AS "M_Std_m02_Shim",
        "M_Point_Inspection-Shim"."Plus_m02" AS "M_Plus_m02_Shim",
        "M_Point_Inspection-Shim"."Minus_m02" AS "M_Minus_m02_Shim",
        "M_Point_Inspection-Shim"."Sc_m02" AS "M_Sc_m02_Shim",
        
        "M_Point_Inspection-Shim"."Std_m03" AS "M_Std_m03_Shim",
        "M_Point_Inspection-Shim"."Plus_m03" AS "M_Plus_m03_Shim",
        "M_Point_Inspection-Shim"."Minus_m03" AS "M_Minus_m03_Shim",
        "M_Point_Inspection-Shim"."Sc_m03" AS "M_Sc_m03_Shim",
        
        "M_Point_Inspection-Shim"."Std_m04" AS "M_Std_m04_Shim",
        "M_Point_Inspection-Shim"."Plus_m04" AS "M_Plus_m04_Shim",
        "M_Point_Inspection-Shim"."Minus_m04" AS "M_Minus_m04_Shim",
        "M_Point_Inspection-Shim"."Sc_m04" AS "M_Sc_m04_Shim",
        
        "M_Point_Inspection-Shim"."Std_m05" AS "M_Std_m05_Shim",
        "M_Point_Inspection-Shim"."Plus_m05" AS "M_Plus_m05_Shim",
        "M_Point_Inspection-Shim"."Minus_m05" AS "M_Minus_m05_Shim",
        "M_Point_Inspection-Shim"."Sc_m05" AS "M_Sc_m05_Shim",
        
        "M_Point_Inspection-Shim"."Std_m06" AS "M_Std_m06_Shim",
        "M_Point_Inspection-Shim"."Plus_m06" AS "M_Plus_m06_Shim",
        "M_Point_Inspection-Shim"."Minus_m06" AS "M_Minus_m06_Shim",
        "M_Point_Inspection-Shim"."Sc_m06" AS "M_Sc_m06_Shim",
        
        "M_Point_Inspection-Shim"."Std_m07" AS "M_Std_m07_Shim",
        "M_Point_Inspection-Shim"."Plus_m07" AS "M_Plus_m07_Shim",
        "M_Point_Inspection-Shim"."Minus_m07" AS "M_Minus_m07_Shim",
        "M_Point_Inspection-Shim"."Sc_m07" AS "M_Sc_m07_Shim",
        
        "M_Point_Inspection-Shim"."Std_m08" AS "M_Std_m08_Shim",
        "M_Point_Inspection-Shim"."Plus_m08" AS "M_Plus_m08_Shim",
        "M_Point_Inspection-Shim"."Minus_m08" AS "M_Minus_m08_Shim",
        "M_Point_Inspection-Shim"."Sc_m08" AS "M_Sc_m08_Shim",
        
        "M_Point_Inspection-Shim"."Std_m09" AS "M_Std_m09_Shim",
        "M_Point_Inspection-Shim"."Plus_m09" AS "M_Plus_m09_Shim",
        "M_Point_Inspection-Shim"."Minus_m09" AS "M_Minus_m09_Shim",
        "M_Point_Inspection-Shim"."Sc_m09" AS "M_Sc_m09_Shim",
        
        "M_Point_Inspection-Shim"."Std_m10" AS "M_Std_m10_Shim",
        "M_Point_Inspection-Shim"."Plus_m10" AS "M_Plus_m10_Shim",
        "M_Point_Inspection-Shim"."Minus_m10" AS "M_Minus_m10_Shim",
        "M_Point_Inspection-Shim"."Sc_m10" AS "M_Sc_m10_Shim",
        
        "M_Point_Inspection-Shim"."Std_m11" AS "M_Std_m11_Shim",
        "M_Point_Inspection-Shim"."Plus_m11" AS "M_Plus_m11_Shim",
        "M_Point_Inspection-Shim"."Minus_m11" AS "M_Minus_m11_Shim",
        "M_Point_Inspection-Shim"."Sc_m11" AS "M_Sc_m11_Shim",
        
        "M_Point_Inspection-Shim"."Std_m12" AS "M_Std_m12_Shim",
        "M_Point_Inspection-Shim"."Plus_m12" AS "M_Plus_m12_Shim",
        "M_Point_Inspection-Shim"."Minus_m12" AS "M_Minus_m12_Shim",
        "M_Point_Inspection-Shim"."Sc_m12" AS "M_Sc_m12_Shim",
        
        "M_Point_Inspection-Shim"."Std_m13" AS "M_Std_m13_Shim",
        "M_Point_Inspection-Shim"."Plus_m13" AS "M_Plus_m13_Shim",
        "M_Point_Inspection-Shim"."Minus_m13" AS "M_Minus_m13_Shim",
        "M_Point_Inspection-Shim"."Sc_m13" AS "M_Sc_m13_Shim",
        
        "M_Point_Inspection-Shim"."Std_m14" AS "M_Std_m14_Shim",
        "M_Point_Inspection-Shim"."Plus_m14" AS "M_Plus_m14_Shim",
        "M_Point_Inspection-Shim"."Minus_m14" AS "M_Minus_m14_Shim",
        "M_Point_Inspection-Shim"."Sc_m14" AS "M_Sc_m14_Shim",
        
        "M_Point_Inspection-Shim"."Std_m15" AS "M_Std_m15_Shim",
        "M_Point_Inspection-Shim"."Plus_m15" AS "M_Plus_m15_Shim",
        "M_Point_Inspection-Shim"."Minus_m15" AS "M_Minus_m15_Shim",
        "M_Point_Inspection-Shim"."Sc_m15" AS "M_Sc_m15_Shim",
        
        "M_Point_Inspection-Shim"."Std_m16" AS "M_Std_m16_Shim",
        "M_Point_Inspection-Shim"."Plus_m16" AS "M_Plus_m16_Shim",
        "M_Point_Inspection-Shim"."Minus_m16" AS "M_Minus_m16_Shim",
        "M_Point_Inspection-Shim"."Sc_m16" AS "M_Sc_m16_Shim",
        
        "M_Point_Inspection-Shim"."Std_m17" AS "M_Std_m17_Shim",
        "M_Point_Inspection-Shim"."Plus_m17" AS "M_Plus_m17_Shim",
        "M_Point_Inspection-Shim"."Minus_m17" AS "M_Minus_m17_Shim",
        "M_Point_Inspection-Shim"."Sc_m17" AS "M_Sc_m17_Shim",
        
        "M_Point_Inspection-Shim"."Std_m18" AS "M_Std_m18_Shim",
        "M_Point_Inspection-Shim"."Plus_m18" AS "M_Plus_m18_Shim",
        "M_Point_Inspection-Shim"."Minus_m18" AS "M_Minus_m18_Shim",
        "M_Point_Inspection-Shim"."Sc_m18" AS "M_Sc_m18_Shim",
        
        "M_Point_Inspection-Shim"."Std_m19" AS "M_Std_m19_Shim",
        "M_Point_Inspection-Shim"."Plus_m19" AS "M_Plus_m19_Shim",
        "M_Point_Inspection-Shim"."Minus_m19" AS "M_Minus_m19_Shim",
        "M_Point_Inspection-Shim"."Sc_m19" AS "M_Sc_m19_Shim",
        
        "M_Point_Inspection-Shim"."Std_m20" AS "M_Std_m20_Shim",
        "M_Point_Inspection-Shim"."Plus_m20" AS "M_Plus_m20_Shim",
        "M_Point_Inspection-Shim"."Minus_m20" AS "M_Minus_m20_Shim",
        "M_Point_Inspection-Shim"."Sc_m20" AS "M_Sc_m20_Shim",
        
        "M_Point_Inspection-Shim"."Std_m21" AS "M_Std_m21_Shim",
        "M_Point_Inspection-Shim"."Plus_m21" AS "M_Plus_m21_Shim",
        "M_Point_Inspection-Shim"."Minus_m21" AS "M_Minus_m21_Shim",
        "M_Point_Inspection-Shim"."Sc_m21" AS "M_Sc_m21_Shim"

    FROM 
        "bom"
    LEFT JOIN 
        "Drawing" 
    ON 
        "bom"."Drawing_No" = "Drawing"."Compact_No_Modify_Drawing"
    LEFT JOIN 
        "Shim" 
    ON 
        "bom"."Shim_No" = "Shim"."Compact_No_Modify"
    LEFT JOIN 
        "Material" AS "Material-Drawing"
    ON 
        "bom"."Drawing_No" = "Material-Drawing"."Compact_No_Modify"
    LEFT JOIN 
        "Material" AS "Material-Shim"
    ON 
        "bom"."Shim_No" = "Material-Shim"."Compact_No_Modify"
        
    LEFT JOIN 
        "M_Point_Inspection" AS "M_Point_Inspection-Shim"
    ON 
        "Material-Shim"."Drawing_no" = "M_Point_Inspection-Shim"."Drawing_No"

    WHERE "bom"."Code_Fg" = $1 AND  "M_Point_Inspection-Shim"."Type2" = $2

    `;

    try {
        if(Type2 === 'SP'){
            dbconnect.query(sqlCommandshim, [Code_Fg, Type2], (err, result) => {
                if (err) {
                    res.status(500).json({
                        success: false,
                        msg: "ดึงข้อมูลไม่สำเร็จ",
                        data: err // 'result' would be undefined in case of error
                    });
                } else {
                    if(result.rows.length > 0){
                        res.status(200).json({
                            success: true,
                            msg: "ดึงข้อมูลทั้งหมดได้สำเร็จ",
                            data: result.rows // PostgreSQL returns data in 'rows'
                        });
                    }else{
                        res.status(200).json({
                            success: true,
                            msg: "ไม่พบข้อมูลที่ทานเรียก ครับ",
                            data: result.rows // PostgreSQL returns data in 'rows'
                        });
                    }
                    
                }
            });
        }else{
            dbconnect.query(sqlCommanddrawing, [Code_Fg, Type2], (err, result) => {
                if (err) {
                    res.status(500).json({
                        success: false,
                        msg: "ดึงข้อมูลไม่สำเร็จ",
                        data: err // 'result' would be undefined in case of error
                    });
                } else {
                    if(result.rows.length > 0){
                        res.status(200).json({
                            success: true,
                            msg: "ดึงข้อมูลทั้งหมดได้สำเร็จ",
                            data: result.rows // PostgreSQL returns data in 'rows'
                        });
                    }else{
                        res.status(200).json({
                            success: true,
                            msg: "ไม่พบข้อมูลที่ทานเรียก ครับ",
                            data: result.rows // PostgreSQL returns data in 'rows'
                        });
                    }
                    
                }
            });
        }
        
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            msg: "มีปัญาเกิดขึ้นระว่างการดึงข้อมูล",
            data: error
        });
    }
};


module.exports = {
    Qcgetmethod,
    Qcpostmethod,
    M_Point_inspection

}