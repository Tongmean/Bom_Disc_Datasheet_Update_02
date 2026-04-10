// import { Link } from 'react-router-dom';
// import { Button, Modal, Collapse } from 'react-bootstrap';
// import { useState } from 'react';
// // import powerQueryscript from '../../Asset/Power-Query-Script.xlsx'
// // import env from "react-dotenv";

const HomeDescription = () => {
  return (
    <div>
      <div className="card mb-2">
        <h5 className="card-header">
          ***ขอแนะนำการใช้ระบบการจัดการข้อมูลผลิตภัณฑ์ดิสเบรก
        </h5>
        <div className="card-body">
          <h5 className="card-title">ฐานข้อมูลแบ่งเป็นหลายส่วนที่ผูกเข้าด้วยกัน เพื่อขึ้นทะเบียนรหัสสินค้าใหม่ (New Product Registration)</h5>  
          <p className="card-text">
            ซึ่งประกอบไปด้วย:
          </p>
          <p className="card-text">
            Product Register: ระบุถึงการเอาข้อมูลหลากหลายส่วนมาผูกเข้าด้วยกัน เพื่อสร้างเป็น Bill Of Material, WIP Code, WIP กระบวนการ
          </p>
          <p className="card-text text-success">
            - ผู้รับผิดชอบ (พี่เนม) : E-mail: ornnicha@compact.brake.com
          </p>
          <p className="card-text">
            Product Spec: ระบุถึงลักษณะภายนอกของสินค้าอย่างเช่น การ Coating, การ Scoarching, การพ่นสี, การ Chamfer, การ Slot อุปกรณ์เสริมอื่น (ตาม Requirement ลูกค้า)
          </p>
          <p className="card-text text-success">
            - ผู้รับผิดชอบ (พี่เนม) : E-mail: ornnicha@compact.brake.com
          </p>
          <p className="card-text">
            Drawing: ระบุถึง BP + WD ที่ต้องใช้แต่ล่ะรุ่น
          </p>
          <p className="card-text text-success">
            - ผู้รับผิดชอบ (พี่หนุงหนิง) : E-mail: rmo_cpi01@compact.com
          </p>
          <p className="card-text">
            Shim: ระบุถึงแผ่น Shim สามารถติดเพิ่มเติมบนสินค้า (ตาม Requirement ลูกค้า)
          </p>
          <p className="card-text text-success">
            - ผู้รับผิดชอบ (พี่หนุงหนิง) : E-mail: rmo_cpi01@compact.com
          </p>
          <p className="card-text">
            RM/PK: ระบุถึง RM (Backing Plate, Shim, WD) หรือ PK (Innner Box, Outer Box, Sticker) ที่เอาไปประกอบสินการ :)
          </p>
          <p className="card-text text-success">
            - ผู้รับผิดชอบ (พี่หนุงหนิง) : E-mail: rmo_cpi01@compact.com
          </p>
          <p className="card-text">
            Data-sheet: ซึ่งประกอบไปด้วย
          </p>
          <p className="card-text">
            - Mold (แม่พิมพ์) : ระบุถึงแม่พิมพ์ + จำนวนชิ้นต่อพิมพ์
          </p>
          <p className="card-text">
            - Machine (เครื่องจักร) : ระบุถึงเครื่องจักร + ขนาดกระบอกสูบ
          </p>
          <p className="card-text">
            - Mold-Machine (แม่พิมพ์-เครื่องจักร): ระบุถึงแม่พิมพ์+เครื่องจักร --> เพื่อทราบได้ว่า แม่พิมพ์ 1 ตัวสามารถขึ้นเครื่องจักรอะไรได้บ้าง
          </p>
          <p className="card-text">
            - Data_Sheet (Weight) : ระบุถึง รุ่น+เกรดเคมี+แม่พิมพ์ --> เพื่อกำหนดน้ำหนัก
          </p>
          <p className="card-text">
            - Data_Sheet (Pressure) : ระบุถึง รุ่น+เกรดเคมี+แม่พิมพ์+เครื่องจักร --> เพื่อกำหนดแรงอัด
          </p>
          <p className="card-text text-success">
            - ผู้รับผิดชอบ (พี่จ้อย) : E-mail: technical@asiacompact.com 
          </p>
          <p className="card-text">
            Component Part: 
          </p>
          <p className="card-text text-success">
            - ผู้รับผิดชอบ (พี่เล็ก) : E-mail: Warawan@compact-brake.com
          </p>
          <p className="card-text">
            E-mark: 
          </p>
          <p className="card-text text-success">
            - ผู้รับผิดชอบ (พี่หยี) : E-mail: suttikan@asiacompact.com
          </p>
          <p className="card-text">
           รูปแบบการบรรจุ Outer: ระบุถึงรูปแบบการบรรจุ Inner Box ใส่ Outer และจำนวนที่บรรจุ
          </p>
          <p className="card-text text-success">
            - ผู้รับผิดชอบ (พี่เนม) : E-mail: ornnicha@compact.brake.com
          </p>
          <p className="card-text">
           โฟมสำเร็จรูปอุปกรณ์เสริม: เป็นอุปกรณ์เสริมที่แนบ (ตาม Requirement ลูกค้า)
          </p>
          <p className="card-text text-success">
            - ผู้รับผิดชอบ (พี่เนม) : E-mail: ornnicha@compact.brake.com
          </p>
        </div>
      </div>

      
    </div>
  );
};

export default HomeDescription;
