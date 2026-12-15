import { Navigate } from 'react-router-dom';

export default function Gardeners() {
  return <Navigate to="/admin/manage/users?role=gardener" replace />;
}
