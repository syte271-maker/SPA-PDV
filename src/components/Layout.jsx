import { NavLink, Outlet } from "react-router-dom";

export default function Layout() {
    return (
        <div className="app">
            <header className="header">
                <NavLink to="/" className="logo">Meu Sistema</NavLink>
                <nav className="nav">
                    <NavLink to="/">Início</NavLink>
                    <NavLink to="/vendas">Vendas</NavLink>
                    <NavLink to="/compras">Compras</NavLink>
                    <NavLink to="/estoque">Estoque</NavLink>
                </nav>
            </header>

            <main className="content">
                <Outlet />
            </main>
        </div>
    );
}