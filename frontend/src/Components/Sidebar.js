import React, { memo } from 'react';
import { HomeOutlined, ExceptionOutlined, FileExcelOutlined, FileExclamationOutlined } from '@ant-design/icons';
import { Menu, Layout } from 'antd';
import { Link } from 'react-router-dom';
import { useAuthContext } from '../Hook/useAuthContext';


const { Sider } = Layout;

const Sidebar = ({ collapsed, onCollapse }) => {
  const { user } = useAuthContext();
  // const navigate = useNavigate();
  // const isAuthenticated = user && user.token;
  // useEffect(()=>{
  //   useAuthContext()
  // },[user.token])
  if (!user) return null;

  const items = [

    { key: '1', icon: <HomeOutlined />, label: <Link to="/home">Home</Link> },

    { key: 'Display', icon: <ExceptionOutlined />, label: 'Display', children: [
      { key: '17', label: <Link to="/bomdisplay">Bill of Material</Link> },
      { key: '13', label: <Link to="/saledisplay">Sale</Link> },
      { key: '12', label: <Link to="/Qcdisplay">Quality Control</Link> },
      { key: '11', label: <Link to="/wipdisplay">WIP Code</Link> },
      { key: '15', label: <Link to="/wipprocessdisplay">WIP Process</Link> },
      { key: '14', label: <Link to="/componentdisplay">Component</Link> },
      // { key: '16', label: <Link to="/datasheetdisplay">Data Sheet (Report)</Link> },
      // { key: '18', label: <Link to="/DatasheetWeight">รุ่น + แม่พมพ์ + ความหนา + เกรด (น้ำหนัก)</Link> },
      // { key: '19', label: <Link to="/DatasheetPressure">รุ่น + แม่พมพ์ + กระบอกสูบ (แรงดัน)</Link> },
            { key: '16', label: <Link to="/datasheetdisplay">Data Sheet (Report)</Link> },
      { key: '18', label: <Link to="/DatasheetWeight">รุ่น + แม่พมพ์ + ความหนา + เกรด (น้ำหนัก)</Link> },
      { key: '19', label: <Link to="/DatasheetPressure">รุ่น + แม่พมพ์ + กระบอกสูบ (แรงดัน)</Link> },
      { key: '20', label: <Link to="/sdPackage">SD-Packaging</Link> },
      { key: '21', label: <Link to="/stdboxdisplay">SD-Display-Box</Link> },
    ]},
    { key: 'Bom', icon: <FileExcelOutlined />, label: <Link to="/productregister">Product Register</Link>},
    { key: 'Product-Spec', icon: <FileExcelOutlined />, label: 'Product Spec', children: [
      { key: '50', label: <Link to="/productspec">Report</Link> },
      { key: '51', label: <Link to="/productspecfile">Product Spec File</Link> },
    ]},

    { key: 'Drawing', icon: <FileExcelOutlined />, label: 'Drawing', children: [
      { key: '80', label: <Link to="/drawing">Part No Register</Link> },
      // { key: '81', label: <Link to="/drawingfile">Drawing File</Link> },
    ]},
    { key: 'Data-Sheet', icon: <FileExcelOutlined />, label: 'Data Sheet', children: [
      // { key: '90', label: <Link to="/dataSheet">Data sheet</Link> },
      { key: '92', label: <Link to="/machine">Machine</Link> },
      { key: '93', label: <Link to="/mold">Mold</Link> },
      // { key: '96', label: <Link to="/dmoldmachine">Mold-Machine</Link> },
      { key: '94', label: <Link to="/chemgrade">เกรดเคมี</Link> },
      // { key: '100', label: <Link to="/partnoMoldthickness">รุ่น+แม้พมพ์+ความหนา</Link> },
      // { key: '101', label: <Link to="/partnoMoldthicknessFormulation">รุ่น+แม้พมพ์+ความหนา+เกรด</Link> },
      // { key: '102', label: <Link to="/partnoMoldthicknessFormulation">รุ่น+แม้พมพ์+ความหนา (D Order)</Link> },
      // { key: '103', label: <Link to="/partnoMoldthicknessMachine">รุ่น+แม้พมพ์+ความหนา+กระบอกสูบ</Link> },
      // { key: '95', label: <Link to="/dweight">D_Weight</Link> },
      // { key: '97', label: <Link to="/dpressure">D_Pressure</Link> },
            { key: '100', label: <Link to="/partnoMoldthickness">รุ่น+แม้พมพ์+ความหนา</Link> },
      { key: '101', label: <Link to="/partnoMoldthicknessFormulation">รุ่น+แม้พมพ์+ความหนา+เกรด</Link> },
      { key: '102', label: <Link to="/partnogradethickness">รุ่น+แม้พมพ์+ความหนา (D Order)</Link> },
      { key: '103', label: <Link to="/partnoMoldthicknessMachine">รุ่น+แม้พมพ์+ความหนา+กระบอกสูบ</Link> },
      // { key: '95', label: <Link to="/dweight">D_Weight</Link> },
      
      // { key: '91', label: <Link to="/datasheetfile">Data sheet File</Link> },
    ]},

    // { key: 'Shim', icon: <FileExcelOutlined />, label: <Link to="/shim">Shim</Link>},
    { key: 'Shim', icon: <FileExcelOutlined />,  label: 'Shim', children: [
      { key: '111', label: <Link to="/shim">Shim</Link> },
      // { key: '112', label: <Link to="/shimfile">Shim File</Link> },
     
    ]},

    { key: 'Package', icon: <ExceptionOutlined />, label: <Link to="/package">PK & RM</Link>},

    { key: 'stdbox', icon: <FileExclamationOutlined />, label: <Link to="/stdbox">รูปแบบ Display Box</Link>},
    { key: 'Outer', icon: <FileExclamationOutlined />, label: <Link to="/Outer">รูปแบบ Outer</Link>},

    { key: 'โฟมสำเร็จรูปอุปกรณ์เสริม', icon: <FileExcelOutlined />, label: <Link to="/additionalpackage">โฟมสำเร็จรูปอุปกรณ์เสริม</Link>},
    // { key: 'kit', icon: <FileExcelOutlined />, label: <Link to="/kit">Kits</Link>},

    { key: 'E-mark', icon: <FileExcelOutlined />, label: <Link to="/emark">E-mark</Link>},
    // { key: 'Component-Part', icon: <FileExcelOutlined />, label: <Link to="/componentpart">Component Part</Link>},
    { key: 'Component-Part', icon: <FileExcelOutlined />, label: 'Component Part', children: [
      { key: '801', label: <Link to="/componentpart">Component Part</Link> },
      { key: '802', label: <Link to="/mpoint">M Point Inspection</Link> },
      { key: '81', label: <Link to="/drawingfile">Drawing File</Link> },
      { key: '82', label: <Link to="/drawingspecificfile">Drawing File (Specific)</Link> },
      { key: '1120', label: <Link to="/shimfile">Shim File</Link> },

    ]},
    { key: 'user', icon: <FileExcelOutlined />, label: 'USER', children: [
      { key: '100', label: <Link to="/usermanagement">User management</Link> },
      { key: '101', label: <Link to="/apimonitor">User Monitoring</Link> },
      // { key: '1120', label: <Link to="/shimfile">Shim File</Link> },

    ]},
    // { key: 'Wip', icon: <FileExcelOutlined />, label: <Link to="/Wip">WIP</Link>},


    



    
    // { key: 'user', icon: <UserOutlined />, label: <Link to="/usermanagement">User management</Link>},
   
  ].filter(item => !item.hidden); // Filter out hidden items

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      onCollapse={onCollapse}
      style={{
        background: 'linear-gradient(180deg, #001529 0%, #0a3d62 100%)',
        boxShadow: '2px 0 6px rgba(0, 0, 0, 0.1)',
      }}
    >
      <div className="logo" style={{ padding: '16px', textAlign: 'center', color: '#fff' }}>
        <div>
          {collapsed ? 'Compact' : 'Compact Brake'}
        </div>
        {collapsed ? `(${user.data.role})` : `${user.data.email}`}
        <div>
          {collapsed ? `` : `(${(user.data.role)})`}
        </div>
      </div>
      <Menu
        theme="dark"
        mode="inline"
        items={items}
      />
    </Sider>
  );
};

// Memoize the Sidebar component to prevent unnecessary re-renders
export default memo(Sidebar);


// import React, { memo } from 'react';
// import { HomeOutlined, ExceptionOutlined, FileExcelOutlined, FileExclamationOutlined } from '@ant-design/icons';
// import { Menu, Layout } from 'antd';
// import { Link } from 'react-router-dom';
// import { useAuthContext } from '../Hook/useAuthContext';

// const { Sider } = Layout;

// const Sidebar = ({ collapsed, onCollapse }) => {
//   const { user } = useAuthContext();
//   if (!user) return null;

//   const items = [
//     { key: '1', icon: <HomeOutlined />, label: <Link to="/home">Home</Link> },

//     { key: 'Display', icon: <ExceptionOutlined />, label: 'Display', children: [
//       { key: '17', label: <Link to="/bomdisplay">Bill of Material</Link> },
//       { key: '13', label: <Link to="/saledisplay">Sale</Link> },
//       { key: '12', label: <Link to="/Qcdisplay">Quality Control</Link> },
//       { key: '11', label: <Link to="/wipdisplay">WIP Code</Link> },
//       { key: '15', label: <Link to="/wipprocessdisplay">WIP Process</Link> },
//       { key: '14', label: <Link to="/componentdisplay">Component</Link> },
//       { key: '16', label: <Link to="/datasheetdisplay">Data Sheet (Report)</Link> },
//       { key: '18', label: <Link to="/DatasheetWeight">รุ่น + แม่พมพ์ + ความหนา + เกรด (น้ำหนัก)</Link> },
//       { key: '19', label: <Link to="/DatasheetPressure">รุ่น + แม่พมพ์ + กระบอกสูบ (แรงดัน)</Link> },
//     ]},
//     { key: 'Bom', icon: <FileExcelOutlined />, label: <Link to="/productregister">Product Register</Link> },
//     { key: 'Product-Spec', icon: <FileExcelOutlined />, label: 'Product Spec', children: [
//       { key: '50', label: <Link to="/productspec">Report</Link> },
//       { key: '51', label: <Link to="/productspecfile">Product Spec File</Link> },
//     ]},
//     { key: 'Drawing', icon: <FileExcelOutlined />, label: 'Drawing', children: [
//       { key: '80', label: <Link to="/drawing">Part No Register</Link> },
//     ]},
//     { key: 'Data-Sheet', icon: <FileExcelOutlined />, label: 'Data Sheet', children: [
//       { key: '92', label: <Link to="/machine">Machine</Link> },
//       { key: '93', label: <Link to="/mold">Mold</Link> },
//       { key: '94', label: <Link to="/chemgrade">เกรดเคมี</Link> },
//       { key: '100', label: <Link to="/partnoMoldthickness">รุ่น+แม้พมพ์+ความหนา</Link> },
//       { key: '101', label: <Link to="/partnoMoldthicknessFormulation">รุ่น+แม้พมพ์+ความหนา+เกรด</Link> },
//       { key: '102', label: <Link to="/partnogradethickness">รุ่น+แม้พมพ์+ความหนา (D Order)</Link> },
//       { key: '103', label: <Link to="/partnoMoldthicknessMachine">รุ่น+แม้พมพ์+ความหนา+กระบอกสูบ</Link> },
//       { key: '95', label: <Link to="/dweight">D_Weight</Link> },
//       // { key: '97', label: <Link to="/dpressure">D_Pressure</Link> },
//     ]},
//     { key: 'Shim', icon: <FileExcelOutlined />, label: 'Shim', children: [
//       { key: '111', label: <Link to="/shim">Shim</Link> },
//     ]},
//     { key: 'Package', icon: <ExceptionOutlined />, label: <Link to="/package">PK & RM</Link> },
//     { key: 'Outer', icon: <FileExclamationOutlined />, label: <Link to="/Outer">รูปแบบ Outer</Link> },
//     { key: 'โฟมสำเร็จรูปอุปกรณ์เสริม', icon: <FileExcelOutlined />, label: <Link to="/additionalpackage">โฟมสำเร็จรูปอุปกรณ์เสริม</Link> },
//     { key: 'E-mark', icon: <FileExcelOutlined />, label: <Link to="/emark">E-mark</Link> },
//     { key: 'Component-Part', icon: <FileExcelOutlined />, label: 'Component Part', children: [
//       { key: '801', label: <Link to="/componentpart">Component Part</Link> },
//       { key: '802', label: <Link to="/mpoint">M Point Inspection</Link> },
//       { key: '81',  label: <Link to="/drawingfile">Drawing File</Link> },
//       { key: '82',  label: <Link to="/drawingspecificfile">Drawing File (Specific)</Link> },
//       { key: '1120', label: <Link to="/shimfile">Shim File</Link> },
//     ]},
//     { key: 'user', icon: <FileExcelOutlined />, label: 'USER', children: [
//       { key: '1001', label: <Link to="/usermanagement">User Management</Link> },
//       { key: '1002', label: <Link to="/apimonitor">User Monitoring</Link> },
//     ]},
//   ].filter(item => !item.hidden);

//   return (
//     <Sider
//       collapsible
//       collapsed={collapsed}
//       onCollapse={onCollapse}
//       width={220} // ✅ Slightly wider to accommodate Thai text
//       style={{
//         background: 'linear-gradient(180deg, #001529 0%, #0a3d62 100%)',
//         boxShadow: '2px 0 6px rgba(0, 0, 0, 0.1)',
//         overflowY: 'auto',   // ✅ Allow scrolling if items overflow
//         overflowX: 'hidden',
//         height: '100vh',
//       }}
//     >
//       {/* Logo / User Info */}
//       <div
//         className="logo"
//         style={{
//           padding: '12px 8px',
//           textAlign: 'center',
//           color: '#fff',
//           fontSize: collapsed ? '10px' : '12px', // ✅ Responsive font for header
//           lineHeight: '1.4',
//           wordBreak: 'break-word',
//         }}
//       >
//         <div style={{ fontWeight: 'bold', fontSize: collapsed ? '11px' : '14px' }}>
//           {collapsed ? 'CB' : 'Compact Brake'}
//         </div>
//         <div style={{ opacity: 0.75, marginTop: 2 }}>
//           {collapsed ? `(${user.data.role})` : user.data.email}
//         </div>
//         {!collapsed && (
//           <div style={{ opacity: 0.6, fontSize: '11px' }}>
//             ({user.data.role})
//           </div>
//         )}
//       </div>

//       {/* Menu */}
//       <Menu
//         theme="dark"
//         mode="inline"
//         items={items}
//         style={{
//           background: 'transparent',
//           fontSize: collapsed ? '11px' : '12px', // ✅ Key: shrink font when collapsed, readable when expanded
//         }}
//       />

//       {/* Global style override for menu item text */}

//     </Sider>
//   );
// };

// export default memo(Sidebar);


