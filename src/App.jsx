import { useState } from "react";
import { Link } from "react-router-dom";

import Home from "./pages/Home.jsx";
import Vendas from "./pages/Vendas.jsx";
import Compras from "./pages/Compras.jsx";
import Estoque from "./pages/Estoque.jsx";

export default function App() {
    const [page, setPage] = useState("home");

    return (
        <div>
            <header className="header">
                <strong>Zero 1 Adega</strong>
                <button className="logo" onClick={() => setPage("home")} title="Início">
                    <img src="/Zero1 adega logo.jpg" alt="Logo" />
                </button>
                <nav className="nav">
                    <button className={page === "home" ? "active" : ""} onClick={() => setPage("home")}>
                        Início
                    </button>
                    <button className={page === "vendas" ? "active" : ""} onClick={() => setPage("vendas")}>
                        Vendas
                    </button>
                    <button className={page === "compras" ? "active" : ""} onClick={() => setPage("compras")}>
                        Compras
                    </button>
                    <button className={page === "estoque" ? "active" : ""} onClick={() => setPage("estoque")}>
                        Estoque
                    </button>
                </nav>
            </header>

            <main className="content">
                {page === "home" && <Home onNavigate={setPage} />}
                {page === "vendas" && <Vendas />}
                {page === "compras" && <Compras />}
                {page === "estoque" && <Estoque />}
            </main>
        </div>
    );
}