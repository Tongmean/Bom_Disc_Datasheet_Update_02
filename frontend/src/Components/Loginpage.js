// import React, { useState } from 'react';
// import { MDBContainer, MDBCol, MDBRow } from 'mdb-react-ui-kit';
// import Button from 'react-bootstrap/Button';
// import Modal from 'react-bootstrap/Modal';
// import Spinner from 'react-bootstrap/Spinner';
// import useLogin from '../Hook/useLogin';
// import 'bootstrap/dist/css/bootstrap.min.css';
// import { useNavigate } from 'react-router-dom';
// import brakeCOA from '../Assets/Disc-logo.png';

// const Loginpage = () => {
//     const [email, setEmail] = useState('');
//     const [password, setPassword] = useState('');
//     const { error, isLoading, login } = useLogin();
//     const [showErrorModal, setShowErrorModal] = useState(false);
//     const navigate = useNavigate();

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         const success = await login(email, password);
//         if (!success) {
//             setShowErrorModal(true);
//         } else {
//             navigate('/home');
//             // alert('Success')
//         }
//     };

//     const handleCloseErrorModal = () => {
//         setShowErrorModal(false);
//     };

//     return (
//         <MDBContainer fluid className="p-3 my-5 h-custom">
//             <MDBRow className="d-flex justify-content-center align-items-center h-100">

//                 <MDBCol col="12" md="6" className="d-flex flex-column align-items-center text-center">

//                     <div className="text-center mt-4">
//                         <h5>ระบบจัดการข้อมูลผลิตภัณฑ์ดิสเบรกสำหรับการผลิต</h5>
//                     </div>
//                     <div className="d-flex justify-content-center w-100">
//                         <img
//                             src={brakeCOA}
//                             className="img-fluid w-75"
//                             alt="Login illustration"
//                         />
//                     </div>

//                 </MDBCol>
//                 <MDBCol col="12" md="6" className="d-flex justify-content-center">
//                     <form onSubmit={handleSubmit} style={{ width: '80%', maxWidth: '400px' }}>
//                         <label htmlFor="exampleInputEmail1">Email</label>
//                         <input
//                             className="form-control"
//                             type="email"
//                             value={email}
//                             onChange={(e) => setEmail(e.target.value)}
//                             required
//                         />
//                         <label htmlFor="exampleInputPassword1">Password</label>
//                         <input
//                             className="form-control"
//                             type="password"
//                             value={password}
//                             onChange={(e) => setPassword(e.target.value)}
//                             required
//                         />

//                         <div className="text-center text-md-start mt-4 pt-2">
//                             <Button className="mb-0 px-5" size="lg" type="submit" disabled={isLoading}>
//                                 {isLoading ? (
//                                     <Spinner
//                                         as="span"
//                                         animation="border"
//                                         size="sm"
//                                         role="status"
//                                         aria-hidden="true"
//                                     />
//                                 ) : (
//                                     'Login'
//                                 )}
//                             </Button>
//                         </div>
//                     </form>
//                 </MDBCol>
//             </MDBRow>

//             {/* Error Modal */}
//             <Modal show={showErrorModal} onHide={handleCloseErrorModal} centered>
//                 <Modal.Header closeButton>
//                     <Modal.Title>Error</Modal.Title>
//                 </Modal.Header>
//                 <Modal.Body>{error}</Modal.Body>
//                 <Modal.Footer>
//                     <Button variant="secondary" onClick={handleCloseErrorModal}>
//                         Close
//                     </Button>
//                 </Modal.Footer>
//             </Modal>
//         </MDBContainer>
//     );
// };

// export default Loginpage;


import React, { useState } from 'react';
import { MDBContainer, MDBCol, MDBRow } from 'mdb-react-ui-kit';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import Spinner from 'react-bootstrap/Spinner';
import Alert from 'react-bootstrap/Alert';
import useLogin from '../Hook/useLogin';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from 'react-router-dom';
import brakeCOA from '../Assets/Disc-logo.png';

const Loginpage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const { error, isLoading, login } = useLogin();
    const [showErrorModal, setShowErrorModal] = useState(false);
    const [showInlineError, setShowInlineError] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setShowInlineError(false);

        const success = await login(email, password);
        if (!success) {
            setShowInlineError(true);
            setShowErrorModal(true);
        } else {
            navigate('/home');
        }
    };

    const handleCloseErrorModal = () => {
        setShowErrorModal(false);
    };

    return (
        <MDBContainer
            fluid
            className="position-fixed top-0 start-0 w-100 vh-100 overflow-hidden d-flex align-items-center justify-content-center p-2 p-md-3"
            style={{
                background: 'linear-gradient(180deg, #eef2f6 0%, #e2e8f0 100%)',
                zIndex: 1000,
            }}
        >
            <div
                className="bg-white shadow overflow-hidden w-100 border"
                style={{
                    maxWidth: '860px',
                    maxHeight: '94vh',
                    borderRadius: '14px',
                    borderColor: '#cbd5e1',
                    borderTop: '4px solid #1d4ed8',
                }}
            >
                <MDBRow className="g-0 align-items-stretch">
                    {/* Left Branding Panel */}
                    <MDBCol
                        xs="12"
                        md="5"
                        className="d-flex flex-column justify-content-center align-items-center text-center p-3 p-md-4"
                        style={{
                            backgroundColor: '#f8fafc',
                            borderRight: '1px solid #e2e8f0',
                        }}
                    >
                        <img
                            src={brakeCOA}
                            className="img-fluid mb-3"
                            alt="Disc Brake Production Logo"
                            style={{ maxHeight: '120px', objectFit: 'contain' }}
                        />
                        <h6
                            className="fw-bold mb-1 lh-base"
                            style={{ color: '#0f172a', fontSize: '0.95rem' }}
                        >
                            ระบบจัดการข้อมูลผลิตภัณฑ์ดิสเบรก
                            <br />
                            สำหรับการผลิต
                        </h6>
                        <p className="text-muted mb-0" style={{ fontSize: '0.78rem' }}>
                            Production Data Management System
                        </p>
                    </MDBCol>

                    {/* Right Login Form Panel */}
                    <MDBCol
                        xs="12"
                        md="7"
                        className="d-flex flex-column justify-content-center p-3 p-sm-4 p-md-5"
                    >
                        <div className="mb-3">
                            <span
                                className="badge rounded-pill mb-2 px-3 py-1 fw-semibold"
                                style={{
                                    backgroundColor: '#eff6ff',
                                    color: '#1d4ed8',
                                    fontSize: '0.72rem',
                                }}
                            >
                                Authorized Access
                            </span>
                            <h4 className="fw-bold mb-1" style={{ color: '#0f172a' }}>
                                Sign in
                            </h4>
                            <p className="text-muted small mb-0">
                                กรุณากรอกอีเมลและรหัสผ่านเพื่อเข้าสู่ระบบ
                            </p>
                        </div>

                        {showInlineError && error && (
                            <Alert
                                variant="danger"
                                dismissible
                                onClose={() => setShowInlineError(false)}
                                className="py-2 px-3 small mb-2"
                                style={{ borderRadius: '8px' }}
                            >
                                {error}
                            </Alert>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <label
                                    htmlFor="loginEmail"
                                    className="form-label fw-semibold small mb-1"
                                    style={{ color: '#334155' }}
                                >
                                    Email Address
                                </label>
                                <input
                                    id="loginEmail"
                                    className="form-control py-2 px-3"
                                    type="email"
                                    placeholder="name@company.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    style={{
                                        borderRadius: '8px',
                                        borderColor: '#cbd5e1',
                                        fontSize: '0.92rem',
                                    }}
                                />
                            </div>

                            <div className="mb-3">
                                <div className="d-flex justify-content-between align-items-center mb-1">
                                    <label
                                        htmlFor="loginPassword"
                                        className="form-label fw-semibold small mb-0"
                                        style={{ color: '#334155' }}
                                    >
                                        Password
                                    </label>
                                    <button
                                        type="button"
                                        className="btn btn-link btn-sm p-0 text-decoration-none fw-medium"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        style={{ fontSize: '0.78rem', color: '#2563eb' }}
                                    >
                                        {showPassword ? 'Hide password' : 'Show password'}
                                    </button>
                                </div>
                                <input
                                    id="loginPassword"
                                    className="form-control py-2 px-3"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    style={{
                                        borderRadius: '8px',
                                        borderColor: '#cbd5e1',
                                        fontSize: '0.92rem',
                                    }}
                                />
                            </div>

                            <div className="d-grid mt-4">
                                <Button
                                    type="submit"
                                    disabled={isLoading}
                                    className="fw-semibold py-2 border-0"
                                    style={{
                                        borderRadius: '8px',
                                        backgroundColor: '#0f172a',
                                        fontSize: '0.95rem',
                                    }}
                                >
                                    {isLoading ? (
                                        <>
                                            <Spinner
                                                as="span"
                                                animation="border"
                                                size="sm"
                                                role="status"
                                                aria-hidden="true"
                                                className="me-2"
                                            />
                                            Signing in...
                                        </>
                                    ) : (
                                        'Login'
                                    )}
                                </Button>
                            </div>
                        </form>
                    </MDBCol>
                </MDBRow>
            </div>

            {/* Error Modal */}
            <Modal show={showErrorModal} onHide={handleCloseErrorModal} centered size="sm">
                <Modal.Header closeButton className="border-0 pb-0">
                    <Modal.Title className="text-danger fw-bold fs-6">
                        เข้าสู่ระบบไม่สำเร็จ
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="text-secondary small pt-2">
                    {error || 'Invalid email or password. Please try again.'}
                </Modal.Body>
                <Modal.Footer className="border-0 pt-0">
                    <Button
                        variant="dark"
                        size="sm"
                        className="px-3"
                        onClick={handleCloseErrorModal}
                        style={{ borderRadius: '6px' }}
                    >
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>
        </MDBContainer>
    );
};

export default Loginpage;