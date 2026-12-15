import { Navigate } from 'react-router-dom';

export default function Customers() {
  return <Navigate to="/admin/manage/users?role=customer" replace />;
}
