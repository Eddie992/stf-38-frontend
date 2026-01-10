import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar/index';
import './MainLayout.css';

const MainLayout = () => {
    return (
        <div className="layout-container">
            <Sidebar />
            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
};
export default MainLayout;