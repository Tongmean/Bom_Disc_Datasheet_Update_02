import React, { useState } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import Sidebar from './Components/Sidebar';
import HeaderComponent from './Components/Header';
import FooterComponent from './Components/Footer';
import { Layout } from 'antd';
import { useAuthContext } from './Hook/useAuthContext';
import Loginpage from "./Components/Loginpage";
//Display
import STDboxDisplay from './Pages/Display/Stdboxdisplay';
import HomepageTwin from './Components/Homepage';
import Homepage from './Pages/Display/Home';
import Wipdisplay from './Pages/Display/Wipdisplay';
import Qcdisplay from './Pages/Display/Qcdisplay';
import Saledisplay from './Pages/Display/Saledisplay';
import Componentdisplay from './Pages/Display/Componentdisplay';
import Wipprocessdisplay from './Pages/Display/Wipprocessdisplay';
import Datasheetdisplay from './Pages/Display/Datasheetdisplay';
import Datasheetdisplaybypartno from './Pages/Display/Datasheetdisplaybypartno';
import Datasheetdisplaydweight from './Pages/Display/Datasheetdisplaydweight';
import HomeDescription from './HomeDescription/HomeDescription';
import APIMonitor from './Pages/Display/Apimonitor';
import Sdpackaging from './Pages/Display/Sdpackaging';
import MainBOMReport from './Pages/Display/BOMReport/MainBOMReport'
//Protect Route
import ProtectedRoute from './Components/ProtectedRoute';
//package
import Package from './Pages/Package/Package';
import CreateDisplayBox from './Pages/Package/Createpackage';
import UpdateDisplayBox from './Pages/Package/Updatepackage';
//Outer
import Outer from './Pages/Outer/Outer';
import CreateOuter from './Pages/Outer/Createouter';
import UpdateOuter from './Pages/Outer/Updateouter';
//data sheet
import DataSheet from './Pages/Datasheet/Datasheet';
import CreateDatasheet from './Pages/Datasheet/Creaatedatasheet';
import UpdateDatasheet from './Pages/Datasheet/Updatedatasheet';
//productspec
import Productspec from './Pages/Productspec/Productspec';
import CreateProductSpec from './Pages/Productspec/Createproductspec';
import UpdateProductSpec from './Pages/Productspec/Updateproductspec';
//Additionalpackage
import Additionalpackage from './Pages/Additionalpackage/Addtionalpackage';
import CreateAdditionalPackage from './Pages/Additionalpackage/Createadditionalpackage';
import UpdateAdditionPackage from './Pages/Additionalpackage/Updateadditionalpackage';
//Shim
import Shim from './Pages/Shim/Shim';
import CreateShim from './Pages/Shim/Createshim';
import UpdateShim from './Pages/Shim/UpdateShim';
//Drawing
import Drawing from './Pages/Drawing/Drawing';
import CreateDrawing from './Pages/Drawing/Createdrawing';
import UpdateDrawing from './Pages/Drawing/Updatedrawing';
//bom
import Bom from './Pages/Bom/Bom';
import CreateBom from './Pages/Bom/Createbom';
import UpdateBom from './Pages/Bom/Updatebom';
import BomExcelImport from './Pages/Bom/BomExcelImport';
import Updatemultiplebom from './Pages/Bom/Updatemultiplebom';

//v2
import Createbomv2 from './Pages/Bom/Createbomv2';
//Drawing File
import Drawingfile from './Pages/Drawingfile/Drawingfile';
import CreateDrawingFile from './Pages/Drawingfile/Createdraingfile';
import UpdateDrawingFile from './Pages/Drawingfile/Updatedrawingfile';
//Productspecfile
import Productspecfile from './Pages/Productspecfile/Productspecfile';
import CreateProductspecFile from './Pages/Productspecfile/Createproductspecfile';
import UpdateProductspecFile from './Pages/Productspecfile/Updateproductspec';
//emark
import Emark from './Pages/Emark/Emark';
import CreateEmark from './Pages/Emark/Createemark';
import UpdateEmark from './Pages/Emark/Updateemark';
//user
import Usermanagement from './Pages/Users/Users';
import CreateUser from './Pages/Users/Createuser';
import UpdateUser from './Pages/Users/Updateuser';
//shimfile
import Shimfile from './Pages/Shimfile/Shimfile';
import CreateShimFile from './Pages/Shimfile/Createshimfile';
import UpdateShimFile from './Pages/Shimfile/Updateshimfile';
//Material
import Material from './Pages/Matertial/Material';
import CreateMaterial from './Pages/Matertial/CreateMaterial';
import UpdateMaterial from './Pages/Matertial/UpdateMaterial';
import MaterialExcelImport from './Pages/Matertial/MaterialExcelImport';
import Updatemultipleshim from './Pages/Shim/Updatemultipleshim';
//kit
import Kit from './Pages/Kit/Kit';

//Datasheet file
import Datasheetfile from './Pages/Datasheetfile/Datasheetfile';
import CreateDatasheetFile from './Pages/Datasheetfile/Createdtasheetfile';
import UpdateDatasheetFile from './Pages/Datasheetfile/Updatedatasheet';
//Data-sheet-Revise
import Machine from './Pages/D_Machine/Machine';
import CreateMachine from './Pages/D_Machine/CreateMachine';
import UpdateMachine from './Pages/D_Machine/UpdateMachine';

import Mold from './Pages/D_Mold/Mold';
import CreateMold from './Pages/D_Mold/CreateMold';
import UpdateMold from './Pages/D_Mold/UpdateMold';
import Chemgrade from './Pages/D_Chemgrade/Chemgrade';
import CreateChemgrade from './Pages/D_Chemgrade/CreateChemgrade';
import UpdateChemgrade from './Pages/D_Chemgrade/UpdateChemgrade';

import D_Weight from './Pages/D_Weight/D_Weight';
import CreateD_Weight from './Pages/D_Weight/CreateD_Weight';
import UpdateD_Weight from './Pages/D_Weight/UpdateD_Weight';

import D_Pressure from './Pages/D_Pressure/D_Pressure';
import CreateD_Pressure from './Pages/D_Pressure/CreateD_Pressure';
import UpdateD_Pressure from './Pages/D_Pressure/UpdateD_Pressure';

import Moldmachine from './Pages/D_Moldmachine/Moldmachine';
import CreateMoldmachine from './Pages/D_Moldmachine/CreateMoldmachine';
import CreateMultipleMoldmachine from './Pages/D_Moldmachine/CreateMultipleMoldmachine';
import UpdateMoldmachine from './Pages/D_Moldmachine/UpdateMoldmachine';

import Wipprocess from './Pages/Wipprocess/Wipprocess';
import CreateWip from './Pages/Wipprocess/CreateWip';
import UpdateWip from './Pages/Wipprocess/UpdateWip';
//Mpoint
import Mpoint from './Pages/M_point/Mpoint';
import CreateMpoint from './Pages/M_point/CreateMpoint';
import UpdateMpoint from './Pages/M_point/UpdateMpoint';
//Drawingspecificfile
import Drawingspecificfile from './Pages/drawingspecificfile/Drawingspecificfile';
import CreateDrawingspecificFile from './Pages/drawingspecificfile/Createdraingfile';
import UpdateDrawingspecificFile from './Pages/drawingspecificfile/Updatedrawingspecificfile';
//Datasheet-V2
import DatasheetPressureGrid from './Pages/D_Report/Datasheetpressure'
import DatasheetWeightGrid from './Pages/D_Report/Datasheetweight';
import DiscBrakeDataSheet from './Pages/D_Report/Datasheetreport';
import DataSheetreportList from './Pages/D_Report/DatasheetReportlist';
//D_partnoMoldthickness
import D_partnoMoldthickness from './Pages/D_partnoMoldthickness/Partnomoldthickness'
import CreatepartnoMoldthickness from './Pages/D_partnoMoldthickness/CreatepartnoMoldthickness'
//
import D_partnoMoldthicknessFormulation from './Pages/D_partnoMoldthicknessFormulation/PartnomoldthicknessFormulation';
import CreatepartnoMoldthicknessFormulation from './Pages/D_partnoMoldthicknessFormulation/CreatepartnoMoldthicknessFormulation';
import UpdatepartnoMoldthicknessFormulation from './Pages/D_partnoMoldthicknessFormulation/UpdatepartnoMoldthicknessFormulation';
import CreatepartnoMoldmachine from './Pages/D_partnomoldmachine/CreatepartnoMoldmachine';
import D_partnoMoldmachine from './Pages/D_partnomoldmachine/PartnomoldMachine';
import UpdatemultiplePartnomoldThicknessformulation from './Pages/D_partnoMoldthicknessFormulation/UpdatemultiplePartnomoldThicknessformulation';
//
import D_partnoGradethickness from './Pages/D_partno_grade_thickness/Partnogradethickness';
import CreatepartnoGradethickness from './Pages/D_partno_grade_thickness/CreatepartnoGradethickness';
import UpdatepartnoGradethickness  from './Pages/D_partno_grade_thickness/UpdatepartnoGradethickness'

import GlobalUpdateAlert from './Components/GlobalUpdateAlert';


import Mainprint from './Pages/STDBOX/Mainprint';
import MainPrint from './Pages/STDBOX/Temple/MainPrint';


import STDbox from './Pages/STDBOX/STDbox';
import PostStdbox from './Pages/STDBOX/postStdbox';
import UpdateStdbox from './Pages/STDBOX/UpdateStdbox';
import StdBoxExcelImport from './Pages/STDBOX/PostArraystdbox';

const { Content } = Layout;

const App = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuthContext();
  // const isAuthenticated = Boolean(user && user.token);
  const isAuthenticated = Boolean(user && user.token && window.location.pathname !== '/' && window.location.pathname !== '/apimonitor');
  // console.log('user', user)
  return (
    <Router>
      <Layout style={{ minHeight: '100vh' }}>
        {/* Sidebar */}
        <Sidebar collapsible collapsed={collapsed} onCollapse={(value) => setCollapsed(value)} />

        <Layout>
          {/* Header */}
          <HeaderComponent />

          {/* Main Content */}
          <Content
            style={{
              margin: '24px 16px',
              padding: '24px',
              background: '#ffffff',
              borderRadius: '4px',
              boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.1)',
            }}
          >
              <GlobalUpdateAlert />
            <Routes>
              
              <Route path='' element={<HomepageTwin/>} />
              <Route path="/apimonitor" element={<APIMonitor />} />
              <Route path='/login' element={isAuthenticated ? <Navigate to='/Home' /> : <Loginpage />} />
              <Route path='/bomdisplay' element={isAuthenticated ? <Homepage /> : <Navigate to='/login' />} />
              <Route path='/bomdisplay/:id' element={isAuthenticated ? <MainBOMReport /> : <Navigate to='/login' />} />
              <Route path='/Home' element={isAuthenticated ? <HomeDescription /> : <Navigate to='/login' />} />
              <Route path='/stdboxdisplay' element={isAuthenticated ? <STDboxDisplay /> : <Navigate to='/login' />} />
              <Route path='/wipdisplay' element={isAuthenticated ? <Wipdisplay /> : <Navigate to='/login' />} />
              <Route path='/wipprocessdisplay' element={isAuthenticated ? <Wipprocessdisplay /> : <Navigate to='/login' />} />
              <Route path='/Qcdisplay' element={isAuthenticated ? <Qcdisplay /> : <Navigate to='/login' />} />
              <Route path='/saledisplay' element={isAuthenticated ? <Saledisplay /> : <Navigate to='/login' />} />
              <Route path='/componentdisplay' element={isAuthenticated ? <Componentdisplay /> : <Navigate to='/login' />} />
              <Route path='/datasheetdisplay/:partno/:press_mold/:hotpress_mold/:thickness' element={isAuthenticated ? <DiscBrakeDataSheet /> : <Navigate to='/login' />} />
              <Route path='/datasheetdisplay' element={isAuthenticated ? <DataSheetreportList /> : <Navigate to='/login' />} />
              <Route path='/DatasheetWeight' element={isAuthenticated ? <DatasheetWeightGrid /> : <Navigate to='/login' />} />
              <Route path='/DatasheetPressure' element={isAuthenticated ? <DatasheetPressureGrid /> : <Navigate to='/login' />} />
              <Route path='/sdPackage' element={isAuthenticated ? <Sdpackaging /> : <Navigate to='/login' />} />
              {/* <Route path='/apimonitor' element={isAuthenticated ? <APIMonitor allowedRoles={['superadmin']}/> : <Navigate to='/login' />} /> */}

              <Route path="/Package" element={isAuthenticated ? <Package /> : <Navigate to='/login' />} />

              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['Rm&Pk']}/>}>
                <Route path="/createPackage" element={<CreateDisplayBox />} />
                <Route path="/Package/:id" element={<UpdateDisplayBox />} />
              </Route>

              <Route path="/outer" element={isAuthenticated ? <Outer /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['Outer']}/>} >
                <Route path="/createouter" element={<CreateOuter />} />
                <Route path="/outer/:id" element={<UpdateOuter />} />
              </Route>

              <Route path="/dataSheet" element={isAuthenticated ? <DataSheet /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['datasheet']}/>}>
                <Route path="/createdatasheet" element={<CreateDatasheet />} />
                <Route path="/datasheet/:id" element={<UpdateDatasheet />} />
              </Route>

              <Route path="/machine" element={isAuthenticated ? <Machine /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['datasheet']}/>}>
                <Route path="/createmachine" element={<CreateMachine />} />
                <Route path="/machine/:id" element={<UpdateMachine />} />
              </Route>

              <Route path="/mold" element={isAuthenticated ? <Mold /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['datasheet']}/>}>
                <Route path="/createmold" element={<CreateMold />} />
                <Route path="/mold/:id" element={<UpdateMold />} />
              </Route>
              <Route path="/partnomoldthickness" element={isAuthenticated ? <D_partnoMoldthickness /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['datasheet']}/>}>
                <Route path="/createpartnomoldthicknesss" element={<CreatepartnoMoldthickness />} />
                {/* <Route path="/mold/:id" element={<CreatepartnoMoldthicknessFormulation />} /> */}
              </Route>
              <Route path="/partnoMoldthicknessFormulation" element={isAuthenticated ? <D_partnoMoldthicknessFormulation/> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['datasheet']}/>}>
                  <Route path="/createpartnomoldthicknesssformulation" element={<CreatepartnoMoldthicknessFormulation />} />
                  <Route path="/partnoMoldthicknessFormulation/:partno_mold_thickness_fomulation" element={<UpdatepartnoMoldthicknessFormulation />} />
                </Route>
              <Route path="/partnoMoldthicknessMachine" element={isAuthenticated ? <D_partnoMoldmachine/> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['datasheet']}/>}>
                  <Route path="/createpartnomoldmachine" element={<CreatepartnoMoldmachine />} />
                  {/* <Route path="/mold/:id" element={<CreatepartnoMoldthicknessFormulation />} /> */}
                </Route>
              <Route path="/partnogradethickness" element={isAuthenticated ? <D_partnoGradethickness/> : <Navigate to='/login' />} />
                <Route path="/CreatepartnoGradethickness" element={<CreatepartnoGradethickness />} />
                  <Route path="/partnogradethickness/:partno_formulation_thickness" element={<UpdatepartnoGradethickness />} />
                  <Route path="/UpdatemultiplePartnomoldThicknessformulation" element={<UpdatemultiplePartnomoldThicknessformulation />} />
                {/* </Route> */}



              <Route path="/chemgrade" element={isAuthenticated ? <Chemgrade /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['datasheet']}/>}>
                <Route path="/createchemgrade" element={<CreateChemgrade />} />
                <Route path="/chemgrade/:id" element={<UpdateChemgrade />} />
              </Route>

              <Route path="/dweight" element={isAuthenticated ? <D_Weight /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['datasheet']}/>}>
                <Route path="/createdweight" element={<CreateD_Weight />} />
                <Route path="/dweight/:id" element={<UpdateD_Weight />} />
              </Route>
              <Route path="/dpressure" element={isAuthenticated ? <D_Pressure /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['datasheet']}/>}>
                <Route path="/createdpressure" element={<CreateD_Pressure />} />
                <Route path="/dpressure/:id" element={<UpdateD_Pressure />} />
              </Route>
              <Route path="/dmoldmachine" element={isAuthenticated ? <Moldmachine /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['datasheet']}/>}>
                <Route path="/createdmoldmachine" element={<CreateMoldmachine />} />
                <Route path="/createmultipledmoldmachine" element={<CreateMultipleMoldmachine />} />
                <Route path="/dmoldmachine/:id" element={<UpdateMoldmachine />} />
              </Route>
              <Route path="/wip" element={isAuthenticated ? <Wipprocess /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['datasheet']}/>}>
                <Route path="/createwip" element={<CreateWip />} />
                <Route path="/wip/:id" element={<UpdateWip />} />
              </Route>


              <Route path="/dataSheetfile" element={isAuthenticated ? <Datasheetfile /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['datasheet']}/>}>
                <Route path="/createdatasheetfile" element={<CreateDatasheetFile />} />
                <Route path="/datasheetfile/:id" element={<UpdateDatasheetFile />} />
              </Route>

              <Route path="/productspec" element={isAuthenticated ? <Productspec /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['productspec']}/>}>
                <Route path="/createproductspec" element={<CreateProductSpec />} />
                <Route path="/productspec/:id" element={<UpdateProductSpec />} />
              </Route>

              <Route path="/additionalpackage" element={isAuthenticated ? <Additionalpackage /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['additionalpackage']}/>}>
                <Route path="/createadditionalpackage" element={<CreateAdditionalPackage />} />
                <Route path="/additionalpackage/:id" element={<UpdateAdditionPackage />} />
              </Route>


              <Route path="/shim" element={isAuthenticated ? <Shim /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['shim']}/>}>
                <Route path="/createshim" element={<CreateShim />} />
                <Route path="/shim/:id" element={<UpdateShim />} />
                <Route path="/updatemultipleshim" element={<Updatemultipleshim />} />
              </Route>

              <Route path="/drawing" element={isAuthenticated ? <Drawing /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['drawing']}/>}>
                <Route path="/createdrawing" element={<CreateDrawing />} />
                <Route path="/drawing/:id" element={<UpdateDrawing />} />
              </Route>

              <Route path="/productregister" element={isAuthenticated ? <Bom /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['productregister']} />}>
                <Route path="/createproductregister" element={<CreateBom />} />
                <Route path="/createproductregisterbyexcel" element={<BomExcelImport />} />
                <Route path="/productregister/:id" element={<UpdateBom />} />
                <Route path="/updateproductregister" element={<Updatemultiplebom />} />
                <Route path="/createproductregisterv2" element={<Createbomv2 />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['superadmin']} />}>
                <Route path="/usermanagement" element={<Usermanagement />} />
                <Route path="/createuser" element={<CreateUser />} />
                <Route path="/user/:id" element={<UpdateUser />} />
                
              </Route>
              

              <Route path="/drawingfile" element={isAuthenticated ? <Drawingfile /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['drawing']}/>}>
                <Route path="/createdrawingfile" element={<CreateDrawingFile />} />
                <Route path="/drawingfile/:id" element={<UpdateDrawingFile />} />
              </Route>

              <Route path="/drawingspecificfile" element={isAuthenticated ? <Drawingspecificfile /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['drawing']}/>}>
                <Route path="/createdrawingspecificfile" element={<CreateDrawingspecificFile />} />
                <Route path="/drawingspecificfile/:id" element={<UpdateDrawingspecificFile />} />
              </Route>

              <Route path="/productspecfile" element={isAuthenticated ? <Productspecfile /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['productspec']}/>}>
                <Route path="/createproductspecfile" element={<CreateProductspecFile />} />
                <Route path="/productspecfile/:id" element={<UpdateProductspecFile />} />
              </Route>
              <Route path="/emark" element={isAuthenticated ? <Emark /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['emark']}/>}>
                <Route path="/createemark" element={<CreateEmark />} />
                <Route path="/emark/:id" element={<UpdateEmark />} />
              </Route>

              <Route path="/shimfile" element={isAuthenticated ? <Shimfile /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['shim']}/>}>
                <Route path="/createshimfile" element={<CreateShimFile />} />
                <Route path="/shimfile/:id" element={<UpdateShimFile />} />
              </Route>

              <Route path="/componentpart" element={isAuthenticated ? <Material /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['componentpart']}/>}>
                <Route path="/createcomponentpart" element={<CreateMaterial />} />
                <Route path="/createcomponentpartyexcel" element={<MaterialExcelImport />} />
                <Route path="/componentpart/:id" element={<UpdateMaterial />} />
                {/* MaterialExcelImport */}
              </Route>
              <Route path="/mpoint" element={isAuthenticated ? <Mpoint /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['componentpart']}/>}>
                <Route path="/creatempoint" element={<CreateMpoint />} />
                <Route path="/mpoint/:id" element={<UpdateMpoint />} />
              </Route>
              <Route path="/kit" element={isAuthenticated ? <Kit /> : <Navigate to='/login' />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['componentpart']}/>}>
                <Route path="/stdbox" element={<STDbox />} />
                <Route path="/stdbox/create" element={<PostStdbox />} />
                <Route path="/stdbox/updateArray" element={<UpdateStdbox />} />
                <Route path="/stdbox/createArray" element={<StdBoxExcelImport />} />
              </Route>
              
              <Route element={<ProtectedRoute allowedRoles={['admin']} allowedPermissions={['componentpart']}/>}>
                {/* <Route path="/creatempoint" element={<CreateMpoint />} /> */}
                <Route path="/stdbox/templete/:id" element={<Mainprint />} />
                <Route path="/stdbox/templete/all" element={<MainPrint />} />

              </Route>

            </Routes>
          </Content>

          <FooterComponent />
        </Layout>
      </Layout>
    </Router>
  );
};

export default App;
