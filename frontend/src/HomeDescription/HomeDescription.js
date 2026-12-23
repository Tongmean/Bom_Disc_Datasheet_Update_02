const DIAGRAM_URL =
  'https://viewer.diagrams.net/?tags=%7B%7D&lightbox=1&viewer-ui=classic&highlight=0000ff&edit=_blank&layers=1&nav=1&title=Bom-disc.drawio&page-id=stM-cyNzYlJVsCfVR_gy&dark=auto#Uhttps%3A%2F%2Fdrive.google.com%2Fuc%3Fid%3D1BqgOMObKcGLCXa1KVVUCcGjiLFg3D3IP%26export%3Ddownload#%7B%22pageId%22%3A%22stM-cyNzYlJVsCfVR_gy%22%7D';

const modules = [
  {
    icon: '📦',
    title: 'Product Register',
    description:
      'รวมข้อมูลจากส่วนต่าง ๆ มาผูกเข้าด้วยกัน เพื่อสร้างเป็น Bill Of Material, WIP Code และ WIP กระบวนการ',
    owner: 'พี่เนม',
    email: 'ornnicha@compact.brake.com',
  },
  {
    icon: '🎨',
    title: 'Product Spec',
    description:
      'รายละเอียดลักษณะภายนอกของสินค้า เช่น การ Coating, Scorching, พ่นสี, Chamfer, Slot และอุปกรณ์เสริมตามที่ลูกค้าต้องการ',
    owner: 'พี่เนม',
    email: 'ornnicha@compact.brake.com',
  },
  {
    icon: '📐',
    title: 'Drawing',
    description: 'แบบระบุ BP และ WD ที่ต้องใช้ในแต่ละรุ่น',
    owner: 'พี่หนุงหนิง',
    email: 'rmo_cpi01@compact.com',
  },
  {
    icon: '🧩',
    title: 'Shim',
    description: 'ข้อมูลแผ่น Shim สำหรับติดเพิ่มเติมบนสินค้าตามความต้องการของลูกค้า',
    owner: 'พี่หนุงหนิง',
    email: 'rmo_cpi01@compact.com',
  },
  {
    icon: '🏷️',
    title: 'RM / PK',
    description:
      'วัตถุดิบและบรรจุภัณฑ์ที่ใช้ประกอบสินค้า ทั้ง RM (Backing Plate, Shim, WD) และ PK (Inner Box, Outer Box, Sticker) 😊',
    owner: 'พี่หนุงหนิง',
    email: 'rmo_cpi01@compact.com',
  },
  {
    icon: '⚙️',
    title: 'Data-sheet',
    description: 'ข้อมูลจำเพาะทางเทคนิคและการผลิต แบ่งเป็น 5 ส่วนหลัก ๆ ดังนี้:',
    details: [
      { label: 'Mold (แม่พิมพ์)', text: 'ระบุแม่พิมพ์และจำนวนชิ้นต่อพิมพ์' },
      { label: 'Machine (เครื่องจักร)', text: 'ระบุเครื่องจักรและขนาดกระบอกสูบ' },
      {
        label: 'Mold-Machine (แม่พิมพ์-เครื่องจักร)',
        text: 'จับคู่ให้รู้ว่าแม่พิมพ์แต่ละตัวขึ้นเครื่องจักรไหนได้บ้าง',
      },
      {
        label: 'Data_Sheet (Weight)',
        text: 'กำหนดน้ำหนักจาก รุ่น + เกรดเคมี + แม่พิมพ์',
      },
      {
        label: 'Data_Sheet (Pressure)',
        text: 'กำหนดแรงอัดจาก รุ่น + เกรดเคมี + แม่พิมพ์ + เครื่องจักร',
      },
    ],
    owner: 'พี่จ้อย',
    email: 'technical@asiacompact.com',
    fullWidth: true,
  },
  {
    icon: '🔩',
    title: 'Component Part',
    description: 'ข้อมูลส่วนประกอบและชิ้นส่วนต่าง ๆ ของผลิตภัณฑ์',
    owner: 'พี่เล็ก',
    email: 'Warawan@compact-brake.com',
  },
  {
    icon: '✅',
    title: 'E-mark',
    description: 'ข้อมูลการรับรองมาตรฐาน E-mark ของสินค้า',
    owner: 'พี่หยี',
    email: 'suttikan@asiacompact.com',
  },
  {
    icon: '📬',
    title: 'รูปแบบการบรรจุ Outer',
    description: 'วิธีบรรจุ Inner Box ลงใน Outer Box พร้อมจำนวนบรรจุต่อกล่อง',
    owner: 'พี่เนม',
    email: 'ornnicha@compact.brake.com',
  },
  {
    icon: '🧽',
    title: 'โฟมสำเร็จรูปอุปกรณ์เสริม',
    description: 'อุปกรณ์เสริมที่แนบไปพร้อมกับสินค้าตามที่ลูกค้าต้องการ',
    owner: 'พี่เนม',
    email: 'ornnicha@compact.brake.com',
  },
];

const HomeDescription = () => {
  return (
    <div className="container-fluid px-0">
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
        {/* Friendly Header */}
        <div
          className="card-header border-0 py-4 px-4"
          style={{
            background: 'linear-gradient(135deg, #e0f2fe 0%, #f0fdf4 100%)',
          }}
        >
          <div className="d-flex align-items-center gap-3">
            <div
              className="bg-white rounded-circle shadow-sm d-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: '52px', height: '52px', fontSize: '1.5rem' }}
            >
              👋
            </div>
            <div>
              <h5 className="mb-1 fw-bold text-dark">
                ยินดีต้อนรับสู่ระบบจัดการข้อมูลผลิตภัณฑ์ดิสเบรก
              </h5>
              <p className="mb-0 text-secondary small">
                ฐานข้อมูลนี้แบ่งออกเป็นหลายส่วนที่เชื่อมโยงกัน เพื่อช่วยให้การขึ้นทะเบียนรหัสสินค้าใหม่ (New Product Registration) ง่ายขึ้นครับ
              </p>
            </div>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="card-body bg-light p-4">
          <div className="row g-3">
            {modules.map((item) => (
              <div
                key={item.title}
                className={item.fullWidth ? 'col-12' : 'col-12 col-md-6'}
              >
                <div className="card h-100 border-0 shadow-sm rounded-4">
                  <div className="card-body d-flex flex-column p-4">
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <span
                        className="bg-primary-subtle rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0"
                        style={{ width: '34px', height: '34px', fontSize: '1.1rem' }}
                      >
                        {item.icon}
                      </span>
                      <h6 className="card-title fw-bold text-dark mb-0">
                        {item.title}
                      </h6>
                    </div>

                    <p className="card-text text-secondary small mb-3">
                      {item.description}
                    </p>

                    {item.details && (
                      <div className="bg-light rounded-3 p-3 mb-3 border border-light-subtle">
                        <ul className="list-unstyled mb-0 small d-flex flex-column gap-2">
                          {item.details.map((detail) => (
                            <li key={detail.label} className="d-flex gap-2">
                              <span className="text-success">•</span>
                              <span>
                                <strong className="text-dark">
                                  {detail.label}:
                                </strong>{' '}
                                <span className="text-secondary">
                                  {detail.text}
                                </span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="mt-auto pt-3 border-top border-light-subtle d-flex flex-wrap align-items-center justify-content-between gap-2">
                      <span className="small text-secondary">
                        💬 ติดต่อ:{' '}
                        <strong className="text-dark">{item.owner}</strong>
                      </span>
                      <a
                        href={`mailto:${item.email}`}
                        className="btn btn-sm btn-outline-success rounded-pill px-3"
                      >
                        ✉️ {item.email}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Gentle Closing Note */}
          <div className="text-center mt-4 small text-secondary">
            หากพบปัญหาหรือมีข้อสงสัย สามารถกดอีเมลเพื่อติดต่อผู้ดูแลแต่ละส่วนได้โดยตรงเลยนะครับ 😊
          </div>
        </div>
      </div>

      {/* Embedded Flowchart Diagram Section */}
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
        <div className="card-header bg-white border-bottom py-3 px-4 d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-2">
            <span
              className="bg-info-subtle rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: '34px', height: '34px', fontSize: '1.1rem' }}
            >
              🗺️
            </span>
            <div>
              <h6 className="mb-0 fw-bold text-dark">
                แผนผังความเชื่อมโยงข้อมูล (BOM Disc Diagram)
              </h6>
              <small className="text-secondary">
                สามารถซูม เลื่อนดูรายละเอียด หรือกดเปิดแบบเต็มหน้าจอได้ครับ
              </small>
            </div>
          </div>
          <a
            href={DIAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm btn-outline-primary rounded-pill px-3"
          >
            ↗ เปิดดูเต็มหน้าจอ
          </a>
        </div>

        <div className="card-body p-0 bg-white">
          <iframe
            title="BOM Disc Flow Diagram"
            src={DIAGRAM_URL}
            style={{ width: '100%', height: '600px', border: 'none' }}
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
};

export default HomeDescription;