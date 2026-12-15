const dbconnect = require('../middleware/Dbconnect');


const SelectedPackages = async (req, res) => {
    try {
        dbconnect.query(`SELECT DISTINCT "Rm_Pk_Id" FROM "Package" WHERE "Group" = 'Inner_Box'`, (err, result) => {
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

const SelectedOuters = async (req, res) => {
    try {
        dbconnect.query(`SELECT DISTINCT "Outer_Id" FROM "Outer" `, (err, result) => {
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

const SelectedDatasheets = async (req, res) => {
    try {
        dbconnect.query(`SELECT DISTINCT "Data_Sheet_No" FROM "Data_Sheet" `, (err, result) => {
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
const SelectedDatasheetsweight = async (req, res) => {
        const mysql =`
        SELECT 

            CONCAT('D', m.partno, '-', f.formulation, '-(', m.thickness, ')') AS "Data_Sheet_No",

            -- D-1
            MAX(CASE WHEN o.piece_order = 'D-1' THEN f.partno_mold_thickness_fomulation END) AS "partno_mold_thickness_fomulation D-1",
            MAX(CASE WHEN o.piece_order = 'D-1' THEN f.formulation END) AS "formulation D-1",
            MAX(CASE WHEN o.piece_order = 'D-1' THEN
                NULLIF(CONCAT_WS(' , ',
                    NULLIF(NULLIF(TRIM(f.grade_f::TEXT), ''), '0'),
                    NULLIF(NULLIF(TRIM(f.grade_u::TEXT), ''), '0')
                ), '')
            END) AS "grade D-1",
            MAX(CASE WHEN o.piece_order = 'D-1' THEN
                NULLIF(CONCAT_WS(' , ',
                    NULLIF(NULLIF(TRIM(f.weight_f::TEXT), ''), '0'),
                    NULLIF(NULLIF(TRIM(f.weight_u::TEXT), ''), '0')
                ), '')
            END) AS "weight D-1",
            MAX(CASE WHEN o.piece_order = 'D-1' THEN o.quantity END) AS "quantity D-1",

            -- D-2
            MAX(CASE WHEN o.piece_order = 'D-2' THEN f.partno_mold_thickness_fomulation END) AS "partno_mold_thickness_fomulation D-2",
            MAX(CASE WHEN o.piece_order = 'D-2' THEN f.formulation END) AS "formulation D-2",
            MAX(CASE WHEN o.piece_order = 'D-2' THEN
                NULLIF(CONCAT_WS(' , ',
                    NULLIF(NULLIF(TRIM(f.grade_f::TEXT), ''), '0'),
                    NULLIF(NULLIF(TRIM(f.grade_u::TEXT), ''), '0')
                ), '')
            END) AS "grade D-2",
            MAX(CASE WHEN o.piece_order = 'D-2' THEN
                NULLIF(CONCAT_WS(' , ',
                    NULLIF(NULLIF(TRIM(f.weight_f::TEXT), ''), '0'),
                    NULLIF(NULLIF(TRIM(f.weight_u::TEXT), ''), '0')
                ), '')
            END) AS "weight D-2",

            -- D-3
            MAX(CASE WHEN o.piece_order = 'D-3' THEN f.partno_mold_thickness_fomulation END) AS "partno_mold_thickness_fomulation D-3",
            MAX(CASE WHEN o.piece_order = 'D-3' THEN f.formulation END) AS "formulation D-3",
            MAX(CASE WHEN o.piece_order = 'D-3' THEN
                NULLIF(CONCAT_WS(' , ',
                    NULLIF(NULLIF(TRIM(f.grade_f::TEXT), ''), '0'),
                    NULLIF(NULLIF(TRIM(f.grade_u::TEXT), ''), '0')
                ), '')
            END) AS "grade D-3",
            MAX(CASE WHEN o.piece_order = 'D-3' THEN
                NULLIF(CONCAT_WS(' , ',
                    NULLIF(NULLIF(TRIM(f.weight_f::TEXT), ''), '0'),
                    NULLIF(NULLIF(TRIM(f.weight_u::TEXT), ''), '0')
                ), '')
            END) AS "weight D-3",

            -- D-4
            MAX(CASE WHEN o.piece_order = 'D-4' THEN f.partno_mold_thickness_fomulation END) AS "partno_mold_thickness_fomulation D-4",
            MAX(CASE WHEN o.piece_order = 'D-4' THEN f.formulation END) AS "formulation D-4",
            MAX(CASE WHEN o.piece_order = 'D-4' THEN
                NULLIF(CONCAT_WS(' , ',
                    NULLIF(NULLIF(TRIM(f.grade_f::TEXT), ''), '0'),
                    NULLIF(NULLIF(TRIM(f.grade_u::TEXT), ''), '0')
                ), '')
            END) AS "grade D-4",
            MAX(CASE WHEN o.piece_order = 'D-4' THEN
                NULLIF(CONCAT_WS(' , ',
                    NULLIF(NULLIF(TRIM(f.weight_f::TEXT), ''), '0'),
                    NULLIF(NULLIF(TRIM(f.weight_u::TEXT), ''), '0')
                ), '')
            END) AS "weight D-4"

        FROM public.datasheet_partno_grade_thickness_order o

        LEFT JOIN datasheet_partno_mold_thickness_fomulation f
            ON o.partno_mold_thickness_grade = f.partno_mold_thickness_fomulation

        LEFT JOIN datasheet_partno_mold_thickness m
            ON f.partno_mold_thickness = m.partno_mold_thickness

        WHERE f.partno_mold_thickness_fomulation IS NOT NULL
        GROUP BY 
            m.partno,
            m.area,
            m.thickness,
            f.formulation
        ORDER BY m.partno ASC;
    `
    // const oldquery = `SELECT DISTINCT "Data_Sheet_No", "Weight_F" FROM "Data_Sheet_Weight"`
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
        console.error(error);
        res.status(500).json({
            success: false,
            msg: "มีปัญาเกิดขึ้นระว่างการดึงข้อมูล",
            data: error
        });
    }
};

const SelectedProductspecs = async (req, res) => {
    try {
        dbconnect.query(`SELECT DISTINCT "Product_Spec_Id", "Status", "Check_Status" FROM "Product_Spec" `, (err, result) => {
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

const Selectedadditionalpackages = async (req, res) => {
    try {
        dbconnect.query(`SELECT DISTINCT "Additional_Package_Id" FROM "Additional_Package" `, (err, result) => {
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

const Selectedshims = async (req, res) => {
    try {
        dbconnect.query(`SELECT DISTINCT "Compact_No_Modify", "Status" FROM "Shim" `, (err, result) => {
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


const Selecteddrawing = async (req, res) => {
    try {
        dbconnect.query(`SELECT DISTINCT "Compact_No_Modify_Drawing", "Status" , "Check_Status" FROM "Drawing"`, (err, result) => {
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

const Selectedemark = async (req, res) => {
    try {
        dbconnect.query(`SELECT DISTINCT "Emark_Id" FROM "Emark" `, (err, result) => {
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

//Sellected Material
const SelectedmaterialWd = async (req, res) => {
    const mysql = 
    `   SELECT DISTINCT id, "Type1", "Type2", "Type3", "ID" 
        FROM "Material" 
        WHERE "Type2" IN ('WD', 'FP', 'FC')`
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
        console.error(error);
        res.status(500).json({
            success: false,
            msg: "มีปัญาเกิดขึ้นระว่างการดึงข้อมูล",
            data: error
        });
    }
};



const Selectedmaterialbp = async (req, res) => {
    try {
        dbconnect.query(`Select DISTINCT id, "Type1", "Type2", "Type3", "ID" FROM "Material" WHERE "Type2" = 'BP' `, (err, result) => {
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


const Selectedmaterialsp = async (req, res) => {
    try {
        dbconnect.query(`Select DISTINCT id, "Type1", "Type2", "Type3", "ID" FROM "Material" WHERE "Type2" = 'SP' `, (err, result) => {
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


const Selectedrmpk = async (req, res) => {
    try {
        dbconnect.query(`SELECT "Rm_Pk_Id", "Erp_Id", "Name_Erp", "Dimension", "Group" FROM "Package"`, (err, result) => {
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



module.exports = {
    SelectedPackages,
    SelectedOuters,
    SelectedDatasheets,
    SelectedProductspecs,
    Selectedadditionalpackages,
    Selectedshims,
    Selecteddrawing,
    Selectedemark,

    SelectedmaterialWd,
    Selectedmaterialbp,
    Selectedmaterialsp,

    Selectedrmpk,
    SelectedDatasheetsweight


}