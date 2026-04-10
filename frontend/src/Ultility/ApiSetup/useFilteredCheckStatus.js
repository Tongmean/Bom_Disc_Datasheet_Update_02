import { useAuthContext } from '../../Hook/useAuthContext';

const useFilteredCheckStatus = () => {
  const { user } = useAuthContext();

  const allStatuses = [
    { label: 'Approve', value: 'Approve' },
    { label: 'Review', value: 'Review' },
    { label: 'Reject', value: 'Reject' },
    { label: 'Wait', value: 'Wait' }
  ];

  const isAdmin = user?.data.role === 'admin';
  const isSpecialAdmin = user?.data.id === 16 || user?.data.id === 18 || user?.data.id === 20; // IDs for special admins

  // Default: admins can't approve, but special admin can
  const filteredStatuses = isAdmin && !isSpecialAdmin
    ? allStatuses.filter(status => status.value !== 'Approve')
    : allStatuses;

  return filteredStatuses;
};

export default useFilteredCheckStatus;
