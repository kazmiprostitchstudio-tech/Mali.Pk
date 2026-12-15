import { Navigate } from 'react-router-dom';

export default function Doctors() {
  return <Navigate to="/admin/manage/users?role=plantdoctor" replace />;
}
