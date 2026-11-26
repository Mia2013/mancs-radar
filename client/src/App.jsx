import { Navigate, Route, Routes } from "react-router";
import { allPages } from "./pages/pages";
import MainLayout from "./pages/layouts/MainLayout";
import MapLayout from "./pages/layouts/MapLayout";
import RoleGuard from "./pages/layouts/RoleGuard";

const renderPage = ({ id, path, component: Page, roles }) => (
    <Route
        key={id}
        path={path}
        element={
            <RoleGuard roles={roles}>
                <Page />
            </RoleGuard>
        }
    />
);

const App = () => {
    return (
        <Routes>
            <Route element={<MainLayout />}>
                {allPages.filter((page) => !page.fullScreen).map(renderPage)}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
            <Route element={<MapLayout />}>
                {allPages.filter((page) => page.fullScreen).map(renderPage)}
            </Route>
        </Routes>
    );
};

export default App;
