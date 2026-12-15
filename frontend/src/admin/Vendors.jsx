import { Navigate } from 'react-router-dom';

export default function Vendors() {
  return <Navigate to="/admin/manage/users?role=nurseryvendor" replace />;
}
