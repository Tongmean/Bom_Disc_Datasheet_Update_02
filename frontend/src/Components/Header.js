import React, { useEffect } from 'react';
import { Layout, Button, Space } from 'antd';
import { LogoutOutlined, ReloadOutlined } from '@ant-design/icons';
import { useAuthContext } from '../Hook/useAuthContext';
import { useLogout } from '../Hook/useLogout';
import { useNavigate, useLocation } from 'react-router-dom';
import TokenTimer from './TokenTimer';

const { Header } = Layout;

const HeaderComponent = () => {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = user && user.token;
  const { logout } = useLogout();

  const onLogout = () => {
    logout();
  };

  const onRefresh = () => {
    window.location.reload(); // Full hard reload of the page
  };

  // useEffect(() => {
  //   if (!isAuthenticated && window.location.pathname !== '/') {
  //     navigate('/login');
  //   }
  // }, [isAuthenticated, navigate]);
  useEffect(() => {
    const allowedPaths = ['/', '/apimonitor'];
    const currentPath = window.location.pathname;
    if (!isAuthenticated && !allowedPaths.includes(currentPath)) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);
  

  if (!user) return null;
  const decodedPath = decodeURIComponent(location.pathname);

  return (
    <Header
      style={{
        padding: '0 24px',
        background: '#ffffff',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
      }}
    >
      <span>
        <h6><TokenTimer token={user.token} /></h6>
      </span>

      {user && (
        <Space>
          <Button icon={<ReloadOutlined />} onClick={onRefresh}>
            Refresh
          </Button>
          <Button type="primary" icon={<LogoutOutlined />} onClick={onLogout}>
            Logout
          </Button>
        </Space>
      )}
    </Header>
  );
};

export default HeaderComponent;
